/**
 * BaseComponent - Abstract Lifecycle Base Class
 * Standardizes DOM rendering, mounting, Nanostores subscriptions,
 * DOM event tracking, and recursive child teardown to prevent memory leaks.
 */
export abstract class BaseComponent {
  protected container: HTMLElement | null = null;
  protected unsubs: Array<() => void> = [];
  protected children: BaseComponent[] = [];

  /**
   * Constructs and returns the root HTMLElement for this component.
   * Subclasses must implement this method.
   */
  public abstract render(): HTMLElement;

  /**
   * Returns the root HTMLElement, calling render() if not yet constructed.
   */
  public getElement(): HTMLElement {
    if (!this.container) {
      this.container = this.render();
    }
    return this.container;
  }

  /**
   * Mounts the rendered component into a target DOM element.
   */
  public mount(target: HTMLElement, position: 'append' | 'prepend' = 'append'): void {
    const el = this.getElement();
    if (!target.contains(el)) {
      if (position === 'prepend' && target.firstChild) {
        target.insertBefore(el, target.firstChild);
      } else {
        target.appendChild(el);
      }
    }
  }

  /**
   * Subscribes to a Nanostore and automatically registers its unsubscribe callback.
   */
  protected subscribe<T>(
    store: { subscribe: (cb: (val: T) => void) => () => void },
    callback: (val: T) => void
  ): void {
    const unsub = store.subscribe(callback);
    this.unsubs.push(unsub);
  }

  /**
   * Adds an event listener to a target and automatically registers removal on destroy.
   */
  protected addEventListener(
    target: EventTarget,
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void {
    target.addEventListener(type, listener, options);
    this.unsubs.push(() => {
      target.removeEventListener(type, listener, options);
    });
  }

  /**
   * Registers a child component whose lifecycle is bound to this component.
   */
  protected registerChild<C extends BaseComponent>(child: C): C {
    this.children.push(child);
    return child;
  }

  /**
   * Destroys all child components, runs all unsubscription callbacks,
   * removes the root DOM node from its parent, and clears internal references.
   */
  public destroy(): void {
    // 1. Teardown children recursively
    for (const child of this.children) {
      try {
        child.destroy();
      } catch (err) {
        console.warn('[BaseComponent] Child destroy error:', err);
      }
    }
    this.children = [];

    // 2. Unsubscribe all store listeners and DOM event listeners
    for (const unsub of this.unsubs) {
      try {
        unsub();
      } catch (err) {
        console.warn('[BaseComponent] Unsub error:', err);
      }
    }
    this.unsubs = [];

    // 3. Remove container node from DOM
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container);
    }
    this.container = null;
  }
}
