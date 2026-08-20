import { describe, it, expect, beforeEach } from 'vitest';
import {
  $activeView,
  $activeTab,
  $isSidebarCollapsed,
  $isInspectorCollapsed,
  $activeModal,
  $isBackendOnline,
  $backendPort,
  $lastHeartbeat,
  setActiveView,
  setActiveTab,
  toggleSidebar,
  setSidebarCollapsed,
  toggleInspector,
  setInspectorCollapsed,
  openModal,
  closeModal,
  setBackendStatus,
} from '@/stores/uiStore';

describe('uiStore', () => {
  beforeEach(() => {
    setActiveView('explorer');
    setSidebarCollapsed(false);
    setInspectorCollapsed(false);
    closeModal();
    setBackendStatus(true, 8999);
  });

  describe('View & Tab Navigation', () => {
    it('should default to explorer view', () => {
      expect($activeView.get()).toBe('explorer');
    });

    it('should set active view to gallery and sync activeTab', () => {
      setActiveView('gallery');
      expect($activeView.get()).toBe('gallery');
      expect($activeTab.get()).toBe('gallery');
    });

    it('should set active view to batch and sync activeTab', () => {
      setActiveView('batch');
      expect($activeView.get()).toBe('batch');
      expect($activeTab.get()).toBe('batch');
    });

    it('should set active view to explorer and sync activeTab', () => {
      setActiveView('explorer');
      expect($activeView.get()).toBe('explorer');
      expect($activeTab.get()).toBe('explorer');
    });

    it('should set active tab and sync activeView for backwards compatibility', () => {
      setActiveTab('gallery');
      expect($activeTab.get()).toBe('gallery');
      expect($activeView.get()).toBe('gallery');

      setActiveTab('explorer');
      expect($activeTab.get()).toBe('explorer');
      expect($activeView.get()).toBe('explorer');
    });
  });

  describe('Sidebar & Inspector Collapse Controls', () => {
    it('should toggle and explicitly set sidebar collapsed state', () => {
      expect($isSidebarCollapsed.get()).toBe(false);

      toggleSidebar();
      expect($isSidebarCollapsed.get()).toBe(true);

      toggleSidebar();
      expect($isSidebarCollapsed.get()).toBe(false);

      setSidebarCollapsed(true);
      expect($isSidebarCollapsed.get()).toBe(true);

      setSidebarCollapsed(false);
      expect($isSidebarCollapsed.get()).toBe(false);
    });

    it('should toggle and explicitly set inspector collapsed state', () => {
      expect($isInspectorCollapsed.get()).toBe(false);

      toggleInspector();
      expect($isInspectorCollapsed.get()).toBe(true);

      toggleInspector();
      expect($isInspectorCollapsed.get()).toBe(false);

      setInspectorCollapsed(true);
      expect($isInspectorCollapsed.get()).toBe(true);

      setInspectorCollapsed(false);
      expect($isInspectorCollapsed.get()).toBe(false);
    });
  });

  describe('Modal State Management', () => {
    it('should open and close modals', () => {
      expect($activeModal.get()).toBeNull();

      openModal('api-playground');
      expect($activeModal.get()).toBe('api-playground');

      openModal('system-doctor');
      expect($activeModal.get()).toBe('system-doctor');

      openModal('shortcuts');
      expect($activeModal.get()).toBe('shortcuts');

      openModal('icon-preview');
      expect($activeModal.get()).toBe('icon-preview');

      closeModal();
      expect($activeModal.get()).toBeNull();
    });
  });

  describe('Backend Status & Heartbeat', () => {
    it('should update backend online status and port', () => {
      const initialHeartbeat = $lastHeartbeat.get();
      setBackendStatus(false, 9000);

      expect($isBackendOnline.get()).toBe(false);
      expect($backendPort.get()).toBe(9000);
      expect($lastHeartbeat.get()).toBeGreaterThanOrEqual(initialHeartbeat);
    });
  });
});
