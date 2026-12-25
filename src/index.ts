import type flatpickr from 'flatpickr';

type DayElement = HTMLSpanElement & { dateObj: Date; $i: number };

export interface Config {
  dateFormat: string;
  altFormat: string;
  theme: string;
}

export interface ElementDate extends Element {
  dateObj: Date;
}

export type MonthElement = HTMLSpanElement & { dateObj: Date; $i: number };

const defaultConfig: Config = {
  dateFormat: 'Y',
  altFormat: 'Y',
  theme: 'light'
};

class YearSelect {
  constructor(fp: flatpickr.Instance, config?: Partial<Config>) {
    this.stubbedCurrentYear = null;
    this.yearsContainer = null;
    this.headerWrapper = null;
    this.rangeEl = null;
    this.fp = fp;

    const pluginConfig: Config = { ...defaultConfig, ...config };

    this.fp.config.dateFormat = pluginConfig.dateFormat;
    this.fp.config.altFormat = pluginConfig.altFormat;
    this.theme = pluginConfig.theme;

    this.shifts = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowDown: 3,
      ArrowUp: -3
    };
  }

  stubbedCurrentYear: number | null;
  yearsContainer: HTMLDivElement | null;
  headerWrapper: ParentNode | null;
  rangeEl: Node | null;
  fp: flatpickr.Instance;
  theme: string;

  private shifts: Record<string, number>;

  private clearNode = (node: HTMLElement) => {
    while (node.firstChild) node.removeChild(node.firstChild);
  };

  private getEventTarget = (event: Event): EventTarget | null => {
    try {
      if (typeof event.composedPath === 'function') {
        const path = event.composedPath();
        return path[0];
      }
      return event.target;
    } catch (error) {
      return event.target;
    }
  };

  private buildYears = () => {
    if (!this.yearsContainer) return;

    this.clearNode(this.yearsContainer);

    const frag = document.createDocumentFragment();

    const startYear = this.fp.currentYear - (this.fp.currentYear % 10) - 1;
    const endYear = startYear + 12;

    for (let i = 0; i < 12; i += 1) {
      const year = this.fp.createDay('flatpickr-yearSelect-year', new Date(startYear + i, 0, 1), 0, i);
      if (year.dateObj.getFullYear() === new Date().getFullYear()) year.classList.add('today');
      year.textContent = String(year.dateObj.getFullYear());
      year.setAttribute('data-year', year.textContent);
      year.addEventListener('click', this.selectYear);
      frag.appendChild(year);
    }

    this.yearsContainer.appendChild(frag);

    if (this.fp.config.minDate && startYear <= this.fp.config.minDate.getFullYear()) {
      this.fp.prevMonthNav.classList.add('flatpickr-disabled');
    } else {
      this.fp.prevMonthNav.classList.remove('flatpickr-disabled');
    }

    if (this.fp.config.maxDate && endYear > this.fp.config.maxDate.getFullYear()) {
      this.fp.nextMonthNav.classList.add('flatpickr-disabled');
    } else {
      this.fp.nextMonthNav.classList.remove('flatpickr-disabled');
    }
  };

  private setRangeElTextContent = () => {
    if (!this.rangeEl) return;

    const startToDisplay = this.fp.currentYear - (this.fp.currentYear % 10);
    const endToDisplay = startToDisplay + 10;
    this.rangeEl.textContent = `${startToDisplay} - ${endToDisplay}`;
  };

  private selectYear = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();

    const eventTarget = this.getEventTarget(e);

    if (!(eventTarget instanceof Element)) return;
    if (eventTarget.classList.contains('flatpickr-disabled')) return;
    if (eventTarget.classList.contains('notAllowed')) return; // necessary??

    this.setYear((eventTarget as MonthElement).dateObj);

    if (this.fp.config.closeOnSelect) {
      const single = this.fp.config.mode === 'single';
      const range = this.fp.config.mode === 'range' && this.fp.selectedDates.length === 2;

      if (single || range) this.fp.close();
    }
  };

  private setYear = (date: Date) => {
    const selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    let selectedDates: Date[] = [];

    switch (this.fp.config.mode) {
      case 'single':
        selectedDates = [selectedDate];
        break;

      case 'multiple':
        selectedDates.push(selectedDate);
        break;

      case 'range':
        if (this.fp.selectedDates.length === 2) {
          selectedDates = [selectedDate];
        } else {
          selectedDates = this.fp.selectedDates.concat([selectedDate]);
          selectedDates.sort((a, b) => a.getTime() - b.getTime());
        }

        break;
    }

    this.fp.setDate(selectedDates, true);
    this.setCurrentlySelected();
  };

  private closeHook = () => {
    if (this.fp.config?.mode === 'range' && this.fp.selectedDates.length === 1) {
      this.fp.clear(false);
    }

    if (!this.fp.selectedDates.length) {
      this.buildYears();
    }
  };

  onParseConfig = () => {
    this.fp.config.enableTime = false;
  };

  setRangeElement = () => {
    if (!this.fp.rContainer) return;

    this.headerWrapper = this.fp.yearElements[0].parentNode?.parentNode || null;
  };

  clearUnnecessaryDOMElements = (): void => {
    if (!this.fp.rContainer) return;

    this.clearNode(this.fp.rContainer);

    for (let i = 0; i < this.fp.monthElements.length; i += 1) {
      const element = this.fp.monthElements[i];
      if (!element.parentNode) continue;

      element.parentNode.removeChild(element);
    }

    for (let i = 0; i < this.fp.yearElements.length; i += 1) {
      const element = this.fp.yearElements[i];
      if (!element.parentNode) continue;

      element.parentNode.removeChild(element);
    }

    while (this.headerWrapper?.lastElementChild) {
      this.headerWrapper.removeChild(this.headerWrapper.lastElementChild);
    }
  };

  build = () => {
    if (!this.fp.rContainer) return;

    this.yearsContainer = this.fp._createElement<HTMLDivElement>('div', 'flatpickr-yearSelect-years');

    if (!this.yearsContainer) return;

    this.yearsContainer.tabIndex = -1;

    this.buildYears();

    this.fp.rContainer.appendChild(this.yearsContainer);
    this.rangeEl = this.fp._createElement<HTMLDivElement>('div', 'flatpickr-yearSelect-range');

    const startYear = this.fp.currentYear - (this.fp.currentYear % 10);
    const endYear = startYear + 10;
    this.rangeEl.textContent = `${startYear} - ${endYear}`;

    this.headerWrapper?.appendChild(this.rangeEl);

    this.fp.calendarContainer.classList.add(`flatpickr-yearSelect-theme-${this.theme}`);
  };

  bindEvents = () => {
    this.fp._bind(this.fp.prevMonthNav, 'click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const startYear = this.fp.currentYear - (this.fp.currentYear % 10) - 1;

      this.fp.changeYear(startYear - 1);
      this.buildYears();
      this.setRangeElTextContent();
    });

    this.fp._bind(this.fp.nextMonthNav, 'click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const startYear = this.fp.currentYear - (this.fp.currentYear % 10) - 1;
      const endYear = startYear + 12;

      this.fp.changeYear(endYear);
      this.buildYears();
      this.setRangeElTextContent();
    });

    this.fp._bind(this.yearsContainer as HTMLElement, 'mouseover', (e: MouseEvent) => {
      const target = this.getEventTarget(e);
      if (this.fp.config.mode === 'range' && target) {
        this.fp.onMouseOver(target as DayElement, 'flatpickr-yearSelect-year');
      }
    });
  };

  setCurrentlySelected = () => {
    if (!this.fp.rContainer) return;
    if (!this.fp.selectedDates.length) return;

    const currentlySelected = this.fp.rContainer.querySelectorAll('.flatpickr-yearSelect-year.selected');

    for (let i = 0; i < currentlySelected.length; i += 1) {
      currentlySelected[i].classList.remove('selected');
    }

    const targetYear = this.fp.selectedDates[0].getFullYear();
    const year = this.fp.rContainer.querySelector(`.flatpickr-yearSelect-year[data-year="${targetYear}"]`);

    if (targetYear && year) {
      year.classList.add('selected');
    }
  };

  onKeyDown = (_v: Date[], _vs: string, _instance: flatpickr.Instance, e: KeyboardEvent) => {
    const shouldMove = this.shifts[e.key] !== undefined;
    if (!shouldMove && e.key !== 'Enter') {
      return;
    }

    if (!this.fp.rContainer || !this.yearsContainer) return;

    const currentlySelected = this.fp.rContainer.querySelector('.flatpickr-yearSelect-year.selected') as HTMLElement;

    let idx = Array.prototype.indexOf.call(this.yearsContainer.children, document.activeElement);

    if (idx === -1) {
      const target = currentlySelected || this.yearsContainer.firstElementChild;
      target.focus();
      idx = (target as MonthElement).$i;
    }

    if (shouldMove) {
      (this.yearsContainer.children[(12 + idx + this.shifts[e.key]) % 12] as HTMLElement).focus();
    } else if (e.key === 'Enter' && this.yearsContainer.contains(document.activeElement)) {
      this.setYear((document.activeElement as MonthElement).dateObj);
    }
  };

  // Help the prev/next year nav honor config.minDate
  stubCurrentYear = () => {
    this.stubbedCurrentYear = this.fp._initialDate.getFullYear();
    this.fp._initialDate.setFullYear(this.stubbedCurrentYear);
    this.fp.currentYear = this.stubbedCurrentYear;
    this.fp.currentMonth = 0;
  };

  unstubCurrentYear = () => {
    if (!this.stubbedCurrentYear) return;

    this.fp._initialDate.setFullYear(this.stubbedCurrentYear);
    this.fp.currentYear = this.stubbedCurrentYear;
    this.stubbedCurrentYear = null;
    this.fp.currentMonth = 0;
  };

  destroyPluginInstance = () => {
    if (this.yearsContainer === null) return;

    const years = this.yearsContainer.querySelectorAll('.flatpickr-yearSelect-year');

    for (let i = 0; i < years.length; i += 1) {
      years[i].removeEventListener('click', this.selectYear);
    }
  };

  onReady = () => {
    this.fp.config.onClose.push(this.closeHook);
    this.fp.loadedPlugins.push('yearSelect');
  };

  setOnClose = () => {
    this.fp.config.onClose = this.fp.config.onClose.filter((hook) => hook !== this.closeHook);
  };
}

function yearSelectPlugin(pluginConfig?: Partial<Config>): flatpickr.Options.Plugin {
  return (fp: flatpickr.Instance) => {
    const yearSelect = new YearSelect(fp, pluginConfig);

    return {
      onParseConfig: () => yearSelect.onParseConfig(),
      onValueUpdate: yearSelect.setCurrentlySelected,
      onKeyDown: yearSelect.onKeyDown,
      onReady: [
        yearSelect.stubCurrentYear,
        yearSelect.setRangeElement,
        yearSelect.clearUnnecessaryDOMElements,
        yearSelect.build,
        yearSelect.bindEvents,
        yearSelect.setCurrentlySelected,
        yearSelect.onReady
      ],
      onDestroy: [yearSelect.unstubCurrentYear, yearSelect.destroyPluginInstance, yearSelect.setOnClose]
    };
  };
}

export default yearSelectPlugin;
