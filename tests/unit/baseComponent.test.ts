import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BaseComponent } from '@/components/Common/BaseComponent';
import { atom } from 'nanostores';

class TestChildComponent extends BaseComponent {
  public isDestroyed = false;

  public render(): HTMLElement {
    const el = document.createElement('div');
    el.className = 'test-child';
    el.textContent = 'Child Content';
    this.container = el;
    return el;
  }

  public override destroy(): void {
    this.isDestroyed = true;
    super.destroy();
  }
}

class TestParentComponent extends BaseComponent {
  public childInstance: TestChildComponent | null = null;
  public clickCount = 0;
  public storeValue = '';

  public render(): HTMLElement {
    const el = document.createElement('div');
    el.id = 'test-parent';
    el.innerHTML = '<button id="btn-action">Click Me</button>';

    const btn = el.querySelector('#btn-action') as HTMLButtonElement;
    this.addEventListener(btn, 'click', () => {
      this.clickCount++;
    });

    this.childInstance = this.registerChild(new TestChildComponent());
    el.appendChild(this.childInstance.render());

    this.container = el;
    return el;
  }

  public bindStore(testAtom: ReturnType<typeof atom<string>>): void {
    this.subscribe(testAtom, (val) => {
      this.storeValue = val;
    });
  }
}

describe('BaseComponent Lifecycle', () => {
  let root: HTMLElement;

  beforeEach(() => {
    document.body.innerHTML = '';
    root = document.createElement('div');
    root.id = 'app-root';
    document.body.appendChild(root);
  });

  it('should render and return container element correctly', () => {
    const comp = new TestParentComponent();
    const el = comp.getElement();

    expect(el).toBeInstanceOf(HTMLElement);
    expect(el.id).toBe('test-parent');
    expect(comp.getElement()).toBe(el); // Identity cache
  });

  it('should mount to target element with append and prepend', () => {
    const existing = document.createElement('span');
    existing.id = 'first-child';
    root.appendChild(existing);

    const compAppended = new TestParentComponent();
    compAppended.mount(root, 'append');
    expect(root.lastElementChild?.id).toBe('test-parent');

    const prependedEl = document.createElement('div');
    prependedEl.id = 'prepended-parent';
    class PrependComp extends BaseComponent {
      public render(): HTMLElement {
        this.container = prependedEl;
        return prependedEl;
      }
    }
    const compPrepended = new PrependComp();
    compPrepended.mount(root, 'prepend');
    expect(root.firstElementChild?.id).toBe('prepended-parent');
  });

  it('should manage and clean up event listeners upon destroy', () => {
    const comp = new TestParentComponent();
    comp.mount(root);

    const btn = root.querySelector('#btn-action') as HTMLButtonElement;
    btn.click();
    expect(comp.clickCount).toBe(1);

    comp.destroy();

    // After destroy, clicks on detached elements should no longer invoke callback
    btn.click();
    expect(comp.clickCount).toBe(1);
    expect(root.contains(comp.getElement())).toBe(false);
  });

  it('should manage and unsubscribe Nanostores listeners upon destroy', () => {
    const testAtom = atom<string>('initial');
    const comp = new TestParentComponent();
    comp.render();
    comp.bindStore(testAtom);

    expect(comp.storeValue).toBe('initial');

    testAtom.set('updated');
    expect(comp.storeValue).toBe('updated');

    comp.destroy();

    testAtom.set('after-destroy');
    // Store value should remain previous value because subscription detached
    expect(comp.storeValue).toBe('updated');
  });

  it('should recursively destroy registered child components', () => {
    const comp = new TestParentComponent();
    comp.mount(root);

    expect(comp.childInstance).not.toBeNull();
    expect(comp.childInstance?.isDestroyed).toBe(false);

    comp.destroy();

    expect(comp.childInstance?.isDestroyed).toBe(true);
  });

  it('should safely handle errors in child destroy or unsubs', () => {
    const comp = new TestParentComponent();
    comp.render();

    const faultyChild = new TestChildComponent();
    vi.spyOn(faultyChild, 'destroy').mockImplementation(() => {
      throw new Error('Child destroy failure');
    });
    // @ts-expect-error accessing protected for testing
    comp.registerChild(faultyChild);

    // Should not throw
    expect(() => comp.destroy()).not.toThrow();
  });
});
