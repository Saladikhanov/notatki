// Screen stack and selection for the iPod. Pure functions, no DOM.
// `itemCounts[i]` is the number of items in menu section i. A contact section counts as 1.

export type Screen = 'menu' | 'list' | 'reading';

export interface State {
  stack: Screen[]; // screens to go back to; the current screen is not in it
  screen: Screen;
  sectionIndex: number;
  itemIndex: number;
  scroll: number; // reading progress, 0 to 1
}

export function initial(sectionIndex = 0): State {
  return { stack: [], screen: 'menu', sectionIndex, itemIndex: 0, scroll: 0 };
}

const clamp = (n: number, max: number) => Math.min(Math.max(n, 0), Math.max(max, 0));

// One wheel step. On the menu and in a list it moves the selection (clamped, no wrap).
// On the reading screen the caller scrolls the text; the state stays the same.
export function step(state: State, itemCounts: number[], by: number): State {
  if (state.screen === 'menu') {
    return { ...state, sectionIndex: clamp(state.sectionIndex + by, itemCounts.length - 1) };
  }
  if (state.screen === 'list') {
    const count = itemCounts[state.sectionIndex] ?? 0;
    return { ...state, itemIndex: clamp(state.itemIndex + by, count - 1) };
  }
  return state;
}

// Centre button or Enter.
export function open(state: State, itemCounts: number[]): State {
  if (state.screen === 'menu') {
    const count = itemCounts[state.sectionIndex] ?? 0;
    if (count < 1) return state;
    return {
      ...state,
      stack: [...state.stack, 'menu'],
      screen: count === 1 ? 'reading' : 'list',
      itemIndex: 0,
      scroll: 0,
    };
  }
  if (state.screen === 'list') {
    return { ...state, stack: [...state.stack, 'list'], screen: 'reading', scroll: 0 };
  }
  return state;
}

// Menu button or Escape. On the main menu it does nothing.
export function back(state: State): State {
  const previous = state.stack[state.stack.length - 1];
  if (!previous) return state;
  return { ...state, stack: state.stack.slice(0, -1), screen: previous, scroll: 0 };
}

// Jump to a section on the main menu (share link, click in the article).
export function selectSection(sectionIndex: number, itemCounts: number[]): State {
  return initial(clamp(sectionIndex, itemCounts.length - 1));
}

export function setScroll(state: State, scroll: number): State {
  return { ...state, scroll: Math.min(Math.max(scroll, 0), 1) };
}
