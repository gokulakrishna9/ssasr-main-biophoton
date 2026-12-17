# Requirements Document

## Introduction

The SSASR React website (Vite, TypeScript, MUI v5, react-router v6) is functionally complete, but its appearance differs from the live site at http://ssasr.org/. The live site is a WordPress theme (`/wp-content/themes/ssasr/`) built on Foundation, with styles in `lib/css/all.css`. This feature brings the React site's look close to the live site and replaces the hero slider and other sliding images with Embla Carousel.

Facts observed on the live site that these requirements are grounded in:

- Accent color is orange `#ff7800`. Link hover and the secondary accent are teal `#02706c`.
- Body text is `#7c7c7c` at 14px in Roboto (fallback Open Sans). Headings use Georgia, bold. Section titles use Open Sans, 16px, bold, uppercase, with a 3px orange underline 65px wide. Strong text uses `#2b2b2b` and `#474747`.
- Page background is white (`#fff`). Light sections use `#f5f5f5`.
- Header menu links are `#9d9c9c` with 14px padding. The current item is orange, bold, with a 3px orange bottom border. Hover color is `#474747`. The "Current Research" item has a dropdown (240px wide, white, soft shadow, `#ccc` item borders). Below 1024px the menu collapses behind a toggler and sub-menus are shown inline.
- The navigation becomes sticky once the page is scrolled past the hero. A back-to-top control appears at the same point.
- The hero is a Foundation Orbit slider with 3 slides (Sir Jagdish Chandra Bose, Sathya Sai Grama, Scientists). Each slide has an image and a white caption card (320px wide, 25px padding, shadow) placed at the bottom right from 768px width. Prev/next buttons and bullets sit at the bottom right of the hero. Orbit's default behavior is to autoplay with a 5000ms delay.
- Inner pages have an orange title bar (`#ff7800`, white text, 34px page title, breadcrumbs at 80% opacity).
- The footer has a `#292929` background, white text, `#777777` links that turn orange on hover, and a bottom strip at 50% opacity.
- Cards (`featured-post`) are white with a 25px padding and a soft shadow that lifts 5px on hover. The gallery is a centered flex wrap of 150px-high cover-fit tiles that stack in one column at 650px and below.

## Glossary

- **Website**: The React application in this repository.
- **Live_Site**: The production website at http://ssasr.org/.
- **Theme**: The MUI theme defined in `src/theme/theme.ts`.
- **Design_Tokens**: The colors, font families, font sizes, spacing and shadows listed in this document, as defined in the Theme.
- **Accent_Orange**: The color `#ff7800`.
- **Accent_Teal**: The color `#02706c`.
- **Site_Header**: The `SiteHeader` component containing the logo and navigation menu.
- **Site_Footer**: The `SiteFooter` component.
- **Page_Title_Bar**: The `PageTitle` component and its surrounding bar on inner pages.
- **Hero_Carousel**: The `HeroCarousel` component on the home page.
- **Image_Gallery**: The `ImageGallery` component and the gallery page.
- **Data_Table**: The `DataTable` component.
- **Embla**: The `embla-carousel-react` package and, for autoplay, the `embla-carousel-autoplay` package.
- **Carousel_Slider**: Any component of the Website that displays images that move horizontally as a slide sequence. This includes the Hero_Carousel.
- **Breakpoint_Desktop**: Viewport width of 1024px or more.
- **Breakpoint_Mobile**: Viewport width below 1024px.
- **Test_Suite**: The Vitest tests run by `npm test`.
- **Build**: The command `npm run build`, which runs `tsc --noEmit` and `vite build`.

## Requirements

### Requirement 1: Theme tokens match the Live_Site

**User Story:** As a visitor, I want the Website to use the same colors and typography as the Live_Site, so that the two sites look like the same brand.

#### Acceptance Criteria

1. THE Theme SHALL define Accent_Orange as the primary color and Accent_Teal as the secondary color.
2. THE Theme SHALL set the page background to `#ffffff` and the light section background to `#f5f5f5`.
3. THE Theme SHALL set body text color to `#7c7c7c`, body font size to 14px, and body font family to Roboto followed by Open Sans and sans-serif.
4. THE Theme SHALL set heading elements h1 to h6 to the Georgia font family with bold weight.
5. THE Theme SHALL set the link color to Accent_Orange and the link hover color to Accent_Teal.
6. THE Theme SHALL define `#2b2b2b` as the strong text color and `#474747` as the navigation hover color.
7. THE Website SHALL load the Roboto and Open Sans web fonts.
8. WHEN a section title is rendered, THE Website SHALL display it in Open Sans, 16px, bold, uppercase, with 1px letter spacing and a 3px high, 65px wide Accent_Orange underline.
9. THE Theme SHALL keep a contrast ratio of at least 4.5:1 for text that the Website renders on the page background and light section background, or THE Website SHALL document each exception in the design document.
10. THE Website SHALL keep the MUI default breakpoints and add a 1024px breakpoint for the header collapse.

### Requirement 2: Header and navigation match the Live_Site

**User Story:** As a visitor, I want the header and menu to look and behave like the Live_Site, so that navigation feels familiar.

#### Acceptance Criteria

1. THE Site_Header SHALL display the SSASR logo on a white background with 25px top padding and a 10px bottom margin.
2. WHILE the viewport is at Breakpoint_Desktop, THE Site_Header SHALL display all menu items in one row with 14px padding on each link.
3. THE Site_Header SHALL render menu links in `#9d9c9c` and render the hovered link in `#474747`.
4. WHILE a menu item matches the current route, THE Site_Header SHALL render that item in Accent_Orange, bold, with a 3px Accent_Orange bottom border.
5. WHERE a menu item has sub-items, THE Site_Header SHALL display a small downward triangle after the label in `#9d9c9c`.
6. WHEN the pointer hovers over a menu item that has sub-items at Breakpoint_Desktop, THE Site_Header SHALL show a dropdown 240px wide with a white background, a shadow of `0 0 25px rgba(0,0,0,0.1)`, and 1px `#ccc` bottom borders between items.
7. WHILE the viewport is at Breakpoint_Mobile, THE Site_Header SHALL hide the menu behind a toggler button aligned to the right of the logo.
8. WHEN the toggler button is activated, THE Site_Header SHALL show the menu as a full-width white list with 1px `#ddd` item separators and sub-items listed inline with a 30px left margin and a 3px `#eee` left border.
9. WHEN the window scroll position exceeds the height of the Hero_Carousel on the home page, or exceeds the height of the Site_Header on other pages, THE Site_Header SHALL make the navigation bar sticky at the top of the viewport.
10. WHEN the window scroll position is below the sticky threshold, THE Site_Header SHALL return the navigation bar to its normal position.
11. WHEN the window scroll position exceeds the sticky threshold, THE Website SHALL show a back-to-top control, and WHEN the control is activated, THE Website SHALL scroll to the top of the page.
12. THE Site_Header SHALL keep the same set of menu items and routes as the existing Website.

### Requirement 3: Footer matches the Live_Site

**User Story:** As a visitor, I want the footer to look like the Live_Site footer, so that the page ends the same way.

#### Acceptance Criteria

1. THE Site_Footer SHALL render with a `#292929` background, white text, and 35px top padding.
2. THE Site_Footer SHALL render footer links and paragraph text in `#777777`.
3. WHEN the pointer hovers over a footer link, THE Site_Footer SHALL render that link in Accent_Orange.
4. THE Site_Footer SHALL render footer headings in Open Sans, 18px, not bold-italic.
5. THE Site_Footer SHALL render a bottom strip with 15px vertical padding, 13px text, and 50% opacity.
6. WHILE the viewport width is 768px or more, THE Site_Footer SHALL display related links in two columns each 48% wide, and WHILE the viewport width is below 768px, THE Site_Footer SHALL display them in one full-width column.
7. THE Site_Footer SHALL keep the existing footer content and links.

### Requirement 4: Home page layout matches the Live_Site

**User Story:** As a visitor, I want the home page to be laid out like the Live_Site home page, so that I see the same sections in the same order.

#### Acceptance Criteria

1. THE home page SHALL display, in order, the Site_Header, the Hero_Carousel, the introductory and news sections, the research links section, and the Site_Footer.
2. WHILE the viewport width is 768px or more, THE Hero_Carousel SHALL display each slide caption in a white card 320px wide with 25px padding and a `0 0 12px rgba(0,0,0,0.2)` shadow, positioned 25px from the bottom and 12px from the right of the hero.
3. WHILE the viewport width is below 768px, THE Hero_Carousel SHALL display each slide caption below the slide image at full width with no shadow.
4. THE Hero_Carousel SHALL display the slide caption title in bold 16px `#474747` text with a 15px bottom margin.
5. THE Hero_Carousel SHALL display the previous and next controls and the position bullets at the bottom right of the hero, aligned to the caption card, in `#474747`.
6. THE home page SHALL render news items with a 130px wide left-floated image, a bold `#2b2b2b` title that changes to Accent_Orange on hover, a `#7c7c7c` description, and 11px meta text.
7. THE home page SHALL render news items on the news list with a 4px double `#ddd` separator between items and no separator after the last item.
8. THE home page SHALL render the research links section on a `#f5f5f5` background with 55px vertical padding and an inset top shadow of `inset 0 5px 15px rgba(0,0,0,0.1)`.
9. THE home page SHALL render research link titles in bold 16px `#2b2b2b` text that changes to Accent_Orange on hover.
10. THE home page SHALL constrain page content to a container with a 1440px maximum width and 15px side padding, and inner content to 1140px maximum width.

### Requirement 5: Content pages match the Live_Site

**User Story:** As a visitor, I want inner pages to look like the Live_Site inner pages, so that reading content feels the same.

#### Acceptance Criteria

1. THE Page_Title_Bar SHALL render with an Accent_Orange background, white text, 18px top padding and 15px bottom padding.
2. THE Page_Title_Bar SHALL render the page title in 34px text with no margin.
3. WHERE breadcrumbs are shown, THE Page_Title_Bar SHALL render them in white at 80% opacity with 12px font size.
4. THE Website SHALL render entry titles in `#686464` at 1.7rem with a 4% bottom margin.
5. THE Website SHALL render paragraph text in `#7c7c7c`, justified, and list item text in `#7c7c7c`.
6. THE Website SHALL render figure captions in `#7c7c7c` at 13px.
7. THE Website SHALL render each content page within a container 1140px wide at most, with 35px vertical margin around featured images.
8. THE Website SHALL render the pages About, Members, Research Projects, Research Team, Publications, Current Research, Biophoton Lab Setup, Plant Electrophysiology, Polyhouse, Gallery and Contact with the same Page_Title_Bar and content container.
9. WHEN a page text or image differs between the Website and the Live_Site, THE Website SHALL keep the existing Website content and change only styling.

### Requirement 6: Tables, gallery and contact match the Live_Site

**User Story:** As a visitor, I want tables, the gallery and the contact page to look like the Live_Site, so that data and forms look consistent.

#### Acceptance Criteria

1. THE Data_Table SHALL render a header row with a `#f5f5f5` background, bold `#2b2b2b` header text, and 1px `#ddd` cell borders.
2. THE Data_Table SHALL render body cell text in `#7c7c7c` at 14px.
3. WHILE the viewport width is below 650px, THE Data_Table SHALL scroll horizontally inside its container without widening the page.
4. THE Image_Gallery SHALL render tiles in a centered, wrapping flex layout with 10px horizontal tile margins, 15px bottom margins, and cover-fit images.
5. THE Image_Gallery SHALL render each tile 150px high, and 30% wide while the viewport width is above 650px.
6. WHILE the viewport width is 650px or less, THE Image_Gallery SHALL render tiles in one column, full width, 200px high.
7. THE Image_Gallery SHALL provide alt text for every image.
8. THE contact page SHALL render the contact details and the feedback form with Accent_Orange primary buttons, 8px 12px button padding, and white button text.
9. THE feedback form SHALL render inputs with a bottom border only, `#ddd`, square corners, and no shadow, matching the Live_Site search input style.
10. WHILE a form field has focus, THE feedback form SHALL render that field with an Accent_Orange bottom border.
11. THE feedback form SHALL keep its existing validation and submission behavior.

### Requirement 7: Embla Carousel for sliding images

**User Story:** As a visitor, I want sliding images to move smoothly and respond to touch and drag, so that browsing images works on desktop and mobile.

#### Acceptance Criteria

1. THE Hero_Carousel SHALL use Embla, via `embla-carousel-react`, to move between slides.
2. THE Website SHALL implement every Carousel_Slider with Embla and SHALL NOT keep a separate hand-written slide mechanism.
3. THE Hero_Carousel SHALL keep the existing `HeroCarouselProps` interface (`slides: HeroSlide[]`) unchanged.
4. THE Hero_Carousel SHALL keep the existing exported helpers `stepIndex`, `nextIndex` and `prevIndex` with unchanged behavior.
5. THE Hero_Carousel SHALL keep the existing `region` role, the `carousel` role description, and the accessible names of the previous and next controls.
6. THE Hero_Carousel SHALL render a non-empty alt attribute for every slide image whose slide data defines alt text.
7. WHEN the next control is activated on the last slide, THE Hero_Carousel SHALL move to the first slide.
8. WHEN the previous control is activated on the first slide, THE Hero_Carousel SHALL move to the last slide.
9. WHEN a user drags or swipes the carousel, THE Hero_Carousel SHALL move to the adjacent slide in the drag direction.
10. WHEN a bullet is activated, THE Hero_Carousel SHALL move to the slide that the bullet represents.
11. THE Hero_Carousel SHALL mark the bullet of the current slide as current.
12. THE Hero_Carousel SHALL auto-advance to the next slide every 5000ms using `embla-carousel-autoplay`, matching the Live_Site Orbit slider.
13. WHEN the pointer hovers over the Hero_Carousel or a control inside it receives keyboard focus, THE Hero_Carousel SHALL pause auto-advance, and WHEN the pointer leaves and focus leaves, THE Hero_Carousel SHALL resume auto-advance.
14. WHERE the user has set the `prefers-reduced-motion: reduce` preference, THE Hero_Carousel SHALL disable auto-advance.
15. WHEN the slide list contains one slide, THE Hero_Carousel SHALL hide the previous and next controls and the bullets and SHALL NOT auto-advance.
16. WHEN the slide list is empty, THE Hero_Carousel SHALL render without error and display no slide.
17. THE Hero_Carousel SHALL loop continuously from the last slide to the first slide.
18. WHEN the Hero_Carousel unmounts, THE Hero_Carousel SHALL destroy the Embla instance and stop auto-advance.
19. THE Website SHALL list `embla-carousel-react` and `embla-carousel-autoplay` in the `dependencies` section of `package.json` and in `package-lock.json`.

### Requirement 8: Test, type-check and build do not regress

**User Story:** As a maintainer, I want the visual changes to keep the project healthy, so that I can deploy with confidence.

#### Acceptance Criteria

1. WHEN `npm test` is run after the changes, THE Test_Suite SHALL pass with no failing tests.
2. WHEN a test fails only because of the intended change from the hand-written slider to Embla or because of an intended style change, THE maintainer SHALL update the test and THE updated test SHALL assert the same behavior from Requirement 7 or the new style.
3. THE Test_Suite SHALL provide Embla test support (for example a mock of `matchMedia`, `IntersectionObserver` and `ResizeObserver`) so that Embla runs under jsdom.
4. WHEN `npm run build` is run after the changes, THE Build SHALL complete with no TypeScript errors and no Vite errors.
5. WHEN `tsc --noEmit` is run after the changes, THE TypeScript compiler SHALL report no errors.
6. THE Website SHALL keep the existing routes, page content, form behavior and accessibility attributes.
7. WHILE the viewport width is between 320px and 1920px, THE Website SHALL render without horizontal page scroll.
8. THE Website SHALL keep the responsive behavior that exists before the changes, with layout changes limited to those listed in Requirements 2 to 6.
9. IF `npm install` is needed for new packages, THEN THE maintainer SHALL run it with the environment variable `NODE_OPTIONS=--use-system-ca`.
10. THE specification `.kiro/specs/ssasr-react-website` SHALL remain unmodified by this feature.
