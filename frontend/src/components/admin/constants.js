export const CATEGORIES = [
  { key: 'laptop',     label: 'Laptops' },
  { key: 'desktop',    label: 'PC Bureau' },
  { key: 'accessoire', label: 'Accessoires' },
  { key: 'composant',  label: 'Composants' },
]

export const CAT_COLOR = {
  laptop:     '#185FA5',
  desktop:    '#1D9E75',
  accessoire: '#E07B00',
  composant:  '#7B5EA7',
}

export const EMPTY_PRODUCT_FORM = {
  name:        '',
  description: '',
  category:    'laptop',
}

export const EMPTY_VARIANT = {
  price:     '',
  stock:     0,
  available: true,
  sku:       '',
  attributes: [], // [{ type: '', value: '' }]
  images:     [], // [{ file, preview }]
  image_urls: [], // string[]
}