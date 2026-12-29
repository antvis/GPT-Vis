import { MockElement } from './renderers';

export class PanelElement extends MockElement {
  ownerDocument = { createElement: () => new PanelElement() };

  constructor() {
    super();
    Object.assign(this.style, { setProperty() {} });
  }

  append(child: MockElement) {
    this.appendChild(child);
  }
}
