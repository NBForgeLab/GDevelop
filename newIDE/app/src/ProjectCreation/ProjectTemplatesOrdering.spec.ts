import { type ExampleShortHeader } from '../Utils/GDevelopServices/Example';
import { type PrivateGameTemplateListingData } from '../Utils/GDevelopServices/Shop';
import { type SearchResult } from '../UI/Search/UseSearchStructuredItem';
import {
  filterExamples,
  filterGameTemplates,
  orderProjectTemplatesForBrowsing,
  orderProjectTemplatesForSearch,
  type ProjectTemplate,
  type TemplateComplexity,
  type TemplateDimension,
  type TemplateType,
} from './ProjectTemplatesOrdering';

const makeExample = (
  slug: string,
  { tags, noThumbnail }: { tags?: Array<string>; noThumbnail?: boolean } = {}
): ExampleShortHeader => ({
  id: slug,
  slug,
  name: slug,
  shortDescription: '',
  description: '',
  license: 'MIT',
  tags: tags || [],
  previewImageUrls: noThumbnail ? [] : ['https://example.com/preview.png'],
  gdevelopVersion: '',
  codeSizeLevel: '',
});
const makeGameTemplate = (
  id: string,
  categories?: Array<string>
): PrivateGameTemplateListingData => ({
  id,
  sellerId: '',
  isSellerGDevelop: true,
  productType: 'GAME_TEMPLATE',
  listing: 'GAME_TEMPLATE',
  name: id,
  description: '',
  categories: categories || [],
  updatedAt: '',
  createdAt: '',
  thumbnailUrls: [],
  prices: [],
  sellerStripeAccountId: '',
  stripeProductId: '',
  appStoreProductId: null,
  creditPrices: [],
});
const withScore = <T>(item: T, score?: number): SearchResult<T> => ({
  item,
  matches: [],
  score,
});
const getIds = (templates: Array<ProjectTemplate>): Array<string> =>
  templates.map(({ id }) => id);

describe('ProjectTemplatesOrdering', () => {
  it('shows first starters, then alternates free, premium and starter', () => {
    const orderedTemplates = orderProjectTemplatesForBrowsing({
      examples: [
        makeExample('no-thumbnail', { noThumbnail: true }),
        makeExample('free-1'),
        makeExample('starting-1'),
        makeExample('starting-2'),
        makeExample('free-2'),
        makeExample('starting-3'),
        makeExample('free-3'),
      ],
      gameTemplates: [makeGameTemplate('premium-1')],
      firstStartersCount: 2,
    });

    expect(getIds(orderedTemplates)).toEqual([
      'starting-1',
      'starting-2',
      'free-1',
      'premium-1',
      'starting-3',
      'free-2',
      'free-3',
      'no-thumbnail',
    ]);
  });

  it('orders search results by score, whatever their type', () => {
    const orderedTemplates = orderProjectTemplatesForSearch({
      examples: [
        withScore(makeExample('starting-1'), 0.1),
        withScore(makeExample('no-thumbnail', { noThumbnail: true }), 0.2),
        withScore(makeExample('free-1'), 0.5),
      ],
      gameTemplates: [withScore(makeGameTemplate('premium-1'), 0.3)],
    });

    expect(getIds(orderedTemplates)).toEqual([
      'starting-1',
      'premium-1',
      'free-1',
      'no-thumbnail',
    ]);
  });

  it('filters by template type, complexity and dimension', () => {
    const examples = [
      withScore(
        makeExample('starting-platformer', {
          tags: ['Starting point', 'Basic controls'],
        })
      ),
      withScore(makeExample('starting-fps', { tags: ['3D'] })),
      withScore(makeExample('game', { tags: ['game'] })),
      withScore(makeExample('feature')),
    ];
    const gameTemplates = [
      withScore(makeGameTemplate('premium-1')),
      withScore(makeGameTemplate('premium-3d', ['3d'])),
    ];
    const getFilteredIds = (
      templateTypes: Array<TemplateType>,
      complexities: Array<TemplateComplexity>,
      dimensions?: Array<TemplateDimension>
    ): Array<string> => [
      ...filterExamples(
        examples,
        new Set(templateTypes),
        new Set(complexities),
        new Set(dimensions || [])
      ).map(({ item }) => item.id),
      ...filterGameTemplates(
        gameTemplates,
        new Set(templateTypes),
        new Set(complexities),
        new Set(dimensions || [])
      ).map(({ item }) => item.id),
    ];

    expect(getFilteredIds([], [])).toHaveLength(6);
    expect(getFilteredIds(['premium'], [])).toEqual([
      'premium-1',
      'premium-3d',
    ]);
    expect(getFilteredIds(['free'], [])).toHaveLength(4);
    expect(getFilteredIds([], ['basic-controls'])).toEqual([
      'starting-platformer',
    ]);
    expect(getFilteredIds([], ['starter-template'])).toEqual(['starting-fps']);
    expect(getFilteredIds([], ['full-game'])).toEqual([
      'game',
      'premium-1',
      'premium-3d',
    ]);
    expect(getFilteredIds(['free'], ['full-game'])).toEqual(['game']);
    expect(getFilteredIds([], [], ['3d'])).toEqual([
      'starting-fps',
      'premium-3d',
    ]);
    expect(getFilteredIds(['premium'], [], ['2d'])).toEqual(['premium-1']);
  });
});
