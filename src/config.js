// Demo scenarios: real customers and products of the rebuilt Amazon-Meta data, chosen so the lists
// are easy to judge. Edit freely; nothing else depends on them.

export const K_OPTIONS = [5, 10, 20]
export const DEFAULT_K = 10

export const DEMO_USERS = [
  {
    id: 'A29SHMCIJG2NSO',
    title: 'Gu riêng: lập trình viên C++ / Windows',
    note: '9 cuốn sách: Modern C++ Design, Effective STL, Inside COM. Nên gợi ý tiếp: Effective C++, ' +
      'The C++ Programming Language, Design Patterns.',
  },
  {
    id: 'AVGX4BYF7J559',
    title: 'Gu riêng: người hâm mộ anime',
    note: '11 DVD và video: Sailor Moon, Outlaw Star, Dragon Ball Z. Nên gợi ý tiếp: các phần Sailor ' +
      'Moon khác, Cowboy Bebop.',
  },
  {
    id: 'A3FF936V6MPPDI',
    title: 'Trường hợp dễ: hip-hop thập niên 90',
    note: '9 đĩa CD: Ready to Die, Reasonable Doubt, It Was Written. Nên gợi ý tiếp: Illmatic, ' +
      'The Blueprint, Enter the Wu-Tang.',
  },
  {
    id: 'A9FDQDNCN2O7H',
    title: 'Nhiều nhóm sản phẩm: sách và phim giả tưởng',
    note: '14 sản phẩm thuộc cả bốn nhóm: Harry Potter, A Game of Thrones, Signs. Danh sách có cả sách ' +
      'lẫn phim không?',
  },
  {
    id: 'A2Z7PA4C4Q3JB0',
    title: 'Ít dữ liệu: 5 nhận xét, mức tối thiểu',
    note: '4 cuốn sách giả tưởng và một album của Metallica: mỗi mô hình theo gu nào?',
  },
  {
    id: 'A82LIVYSX6WZ9',
    title: 'Nhận xét rất nhiều: người mê phim',
    note: '269 DVD và video, tất cả đều bị loại khỏi danh sách gợi ý.',
  },
]

// Each product's group and cover, for the landing page. The book covers are Open Library's, by cover
// id (its lookups by ISBN are rate-limited; several of these are Amazon's own 2007 images that it
// archived); the album cover is the Cover Art Archive's (MusicBrainz) for Abbey Road. `npm run covers`
// saves them in public/covers/, so the page shows them without internet.
export const DEMO_PRODUCTS = [
  {
    asin: '0590353403',
    title: "Bộ truyện: Harry Potter and the Sorcerer's Stone",
    note: 'Các tập Harry Potter khác và các bộ phim nên xuất hiện.',
    group: 'Book',
    cover: 'https://covers.openlibrary.org/b/id/14348601-M.jpg',
  },
  {
    asin: '0201924889',
    title: 'Sách chuyên sâu: Effective C++',
    note: 'Danh sách mua kèm của nó: Design Patterns, The C++ Programming Language, More Effective C++, ' +
      'Exceptional C++.',
    group: 'Book',
    cover: 'https://covers.openlibrary.org/b/id/136618-M.jpg',
  },
  {
    asin: '1556227043',
    title: "Ít người biết: Developer's Workshop to COM and ATL 3.0",
    note: 'Chỉ có 5 người nhận xét: trường hợp khó nhất.',
    group: 'Book',
    cover: 'https://covers.openlibrary.org/b/id/776925-M.jpg',
  },
  {
    asin: 'B000002UB2',
    title: 'Album dễ đoán: Abbey Road',
    note: 'Các album khác của The Beatles nên đứng đầu mọi danh sách.',
    group: 'Music',
    cover: 'https://coverartarchive.org/release-group/9162580e-5df4-32de-80cc-f45a8d8a9b1d/front-250',
  },
  {
    asin: '158788772X',
    title: 'Sách có phim: The Godfather',
    note: 'Các tiểu thuyết khác của Puzo, hay các bộ phim?',
    group: 'Book',
    cover: 'https://covers.openlibrary.org/b/id/8276430-M.jpg',
  },
]
