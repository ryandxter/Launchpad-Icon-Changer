"""
Dual-watchdog anti-zombie process supervisor for Python Cocoa sidecar daemon.
Guarantees instant self-termination (<10ms on stdin EOF, <1.5s on dead parent PID)
when the parent Electron process exits, crashes, or is forcefully terminated.
"""

import os
import sys
import time
import threading
import logging

logger = logging.getLogger(__name__)


def _stdin_eof_watchdog():
    """
    Watchdog 1: Blocks on reading from standard input.
    When parent process dies or closes the stdin pipe, sys.stdin.read(1) unblocks with EOF ('').
    Triggers immediate process termination.
    """
    try:
        while True:
            char = sys.stdin.read(1)
            if not char:  # EOF reached (parent pipe closed)
                logger.info("[Watchdog] Stdin pipe closed by parent. Terminating sidecar process...")
                os._exit(0)
    except Exception as e:
        logger.warning(f"[Watchdog] Stdin watchdog exception: {e}. Terminating sidecar...")
        os._exit(0)


def _parent_pid_watchdog(parent_pid: int, poll_interval: float = 1.0):
    """
    Watchdog 2: Periodically verifies parent PID is alive.
    If parent PID becomes 1 (adopted by launchd on macOS) or os.kill(pid, 0) fails,
    terminates the process immediately.
    """
    try:
        while True:
            time.sleep(poll_interval)
            
            # Check 1: Adopted by init/launchd
            if os.getppid() == 1:
                logger.info("[Watchdog] Process adopted by launchd (ppid=1). Parent died. Exiting...")
                os._exit(0)
                
            # Check 2: Signal 0 check on specific parent PID
            if parent_pid > 0:
                try:
                    os.kill(parent_pid, 0)
                except (ProcessLookupError, OSError):
                    logger.info(f"[Watchdog] Parent PID {parent_pid} no longer exists. Exiting...")
                    os._exit(0)
    except Exception as e:
        logger.warning(f"[Watchdog] Parent PID watchdog exception: {e}. Exiting...")
        os._exit(0)


def start_watchdogs(parent_pid: int = 0):
    """
    Starts both anti-zombie watchdog threads as daemon threads.
    """
    # Start stdin EOF thread if stdin is attached to a pipe (not a tty)
    if not sys.stdin.isatty():
        t_stdin = threading.Thread(target=_stdin_eof_watchdog, name="StdinEOFWatchdog", daemon=True)
        t_stdin.start()
        logger.info("[Watchdog] Stdin EOF pipe watchdog active")

    # Start parent PID poller thread if parent_pid is provided
    if parent_pid > 0 or os.getppid() > 1:
        effective_parent = parent_pid if parent_pid > 0 else os.getppid()
        t_pid = threading.Thread(
            target=_parent_pid_watchdog,
            args=(effective_parent,),
            name="ParentPIDWatchdog",
            daemon=True
        )
        t_pid.start()
        logger.info(f"[Watchdog] Parent PID watchdog active (watching PID {effective_parent})")
