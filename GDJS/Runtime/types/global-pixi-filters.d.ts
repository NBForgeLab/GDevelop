import * as PixiFilters from 'pixi-filters';

declare global {
  namespace PIXI {
    export import filters = PixiFilters;
  }
}
