# Requirements Document

## Introduction

This document specifies a React conversion of the Sai Society for Advanced Scientific Research (SSASR) website at http://ssasr.org/, which currently runs on WordPress. SSASR is a charitable society established in September 2014 at Sathya Sai Grama, Muddenahalli, Karnataka. It supports scientific research as service to society, with a current focus on Ultraweak Photon Emission (UPE) research in plants.

The existing site has these pages (menu label, then source URL path):

- Home (`/`): hero slides, welcome text, quotations, news and events, gallery teaser, video teaser, contact footer
- About SSASR (`/about-ssasr/`)
- Members/Patrons (`/ssasr-team/`)
- Research Projects (`/research-projects/`)
- Research Team (`/tts-research-team/`)
- Publications (`/publications/`)
- Current Research (`/current-research/`)
- Biophoton Research and BPE Lab Setup (`/biophoton-research-and-bpe-lab-setup/`)
- Plant Electrophysiological Experiments (`/plant-electrophysiological-experiments/`)
- Polyhouse Construction (`/polyhouse-construction/`)
- Study of Ultraweak Photon Emission from plant under abiotic stresses (a menu item whose target page was not found during review)
- Photo Gallery (`/photo-gallery/photomultiplier/`)
- Contact Us (`/contact/`), which includes a feedback form

Every page shares a header with the navigation menu and a footer with the society address, phone number, email address, and links to related websites (ssslst.org, saiprakashana.org, sssche.org, annapoorna.org.in, sanathanavani.org).

The React application has three layers:

1. A data layer of plain objects that hold all site content.
2. A component layer of reusable Material UI components that receive content through props.
3. A page layer in which each page composes data objects with components.

React Router handles navigation between pages.

## Glossary

- **Application**: The React single-page application that replaces the SSASR WordPress website.
- **Data_Module**: A JavaScript or TypeScript module that exports plain objects or arrays holding site content, with no JSX and no React imports.
- **Component_Library**: The set of reusable React components built on Material UI, located separately from the Data_Modules and pages.
- **Page**: A React component mapped to one route that imports Data_Modules and passes their content as props to components from the Component_Library.
- **Router**: The React Router instance that maps URL paths to Pages.
- **Navigation_Data**: The Data_Module that lists menu items, each with a label and a route path.
- **Site_Header**: The Component_Library component that shows the society name, logo, and navigation menu.
- **Site_Footer**: The Component_Library component that shows contact details and related website links.
- **Theme**: The single Material UI theme object that defines the Application palette, typography, and breakpoints.
- **Gallery_Item**: A Data_Module entry for one image, with a source path, a caption, and alternative text.
- **Person_Record**: A Data_Module entry for one person, with a name, designation, and institution or organization.
- **Feedback_Form**: The form on the Contact Page with fields for name, email, subject, and message.
- **Visitor**: A person using a web browser to view the Application.
- **Mobile_Viewport**: A browser viewport narrower than 600 pixels.
- **Supported_Browser**: The current stable release of Chrome, Firefox, Safari, or Edge.

## Requirements

### Requirement 1: Application Structure

**User Story:** As a developer, I want content, components, and pages kept in separate layers, so that I can change content without editing components.

#### Acceptance Criteria

1. THE Application SHALL be built with React and Material UI.
2. THE Application SHALL place Data_Modules, Component_Library components, and Pages in three separate top-level source directories.
3. THE Data_Modules SHALL export only plain JavaScript or TypeScript values (objects, arrays, strings, numbers).
4. THE Component_Library SHALL receive all displayed content through props.
5. THE Component_Library SHALL contain no hard-coded SSASR content text.
6. THE Page SHALL obtain its content by importing Data_Modules.
7. THE Page SHALL render that content by composing Component_Library components.
8. THE Application SHALL define one Theme and apply it to all Pages through the Material UI ThemeProvider.

### Requirement 2: Data Layer Content Coverage

**User Story:** As a content editor, I want every piece of website content stored in data objects, so that I can update the site by editing data files only.

#### Acceptance Criteria

1. THE Data_Modules SHALL contain the society name, registration details (Society Reg. No. CBL-S165-2014-15, registered 25 September 2014), and the About text.
2. THE Data_Modules SHALL contain the home page welcome text, the hero slide entries, and the quotations with their attributions.
3. THE Data_Modules SHALL contain the Navigation_Data with one entry for each menu item listed in the Introduction.
4. THE Data_Modules SHALL contain Person_Records for society members, patrons, research team members, and advisors, grouped by role.
5. THE Data_Modules SHALL contain the research project descriptions, the current research areas, and the research facility descriptions.
6. THE Data_Modules SHALL contain the publication entries, including the United States Patent US 10,902,840 B2 and the 2020 Biology journal paper, each with a title, authors where applicable, and a link where one exists.
7. THE Data_Modules SHALL contain the content of the Biophoton Research and BPE Lab Setup, Plant Electrophysiological Experiments, and Polyhouse Construction pages.
8. THE Data_Modules SHALL contain Gallery_Items with a source path, a caption, and alternative text for each photograph in the Photo Gallery.
9. THE Data_Modules SHALL contain the video entries, including the lab tour video at https://ssasr.org/wp-content/uploads/videos/Final-Lab%20Tour%20with%20Audio.mp4.
10. THE Data_Modules SHALL contain the contact details: the address, the telephone number +91 8762 261 769, the email address info@ssasr.org, and the chairman and secretary contact entries.
11. THE Data_Modules SHALL contain the related website entries, each with a label and a URL.
12. THE Data_Modules SHALL contain the news and events entries shown on the Home Page.
13. IF a Data_Module entry that is required by a Page is missing a required field, THEN THE Application SHALL report the missing field through a TypeScript type error at build time or a console error at run time.

### Requirement 3: Reusable Material UI Components

**User Story:** As a developer, I want a library of reusable Material UI components, so that Pages share consistent layout and styling.

#### Acceptance Criteria

1. THE Component_Library SHALL provide the Site_Header, the Site_Footer, and a page layout component that wraps a Page with the Site_Header and the Site_Footer.
2. THE Component_Library SHALL provide a page title component that renders a heading and a breadcrumb trail showing Home and the current page name.
3. THE Component_Library SHALL provide a hero carousel component that renders slides from an array of slide entries.
4. THE Component_Library SHALL provide a quotation component that renders a quotation text and its attribution.
5. THE Component_Library SHALL provide a content section component that renders a heading and a list of paragraphs.
6. THE Component_Library SHALL provide a table component that renders column headings and rows of strings, for use with Person_Records.
7. THE Component_Library SHALL provide a card component that renders a title, an excerpt, and a link, for use with news and events entries.
8. THE Component_Library SHALL provide an image gallery component that renders an array of Gallery_Items in a responsive grid.
9. THE Component_Library SHALL provide a video player component that renders a video from a source URL.
10. THE Component_Library SHALL provide a contact details component that renders an address, a telephone number, and an email address.
11. THE Component_Library SHALL provide the Feedback_Form component.
12. THE Component_Library SHALL build every component from Material UI components.
13. WHEN a list passed to a Component_Library component is empty, THE Component_Library component SHALL render without error and display no list items.

### Requirement 4: Routing and Navigation

**User Story:** As a visitor, I want to move between pages using the menu and links, so that I can find information without reloading the site.

#### Acceptance Criteria

1. THE Router SHALL map each of the following paths to one Page: `/`, `/about`, `/members`, `/research-projects`, `/research-team`, `/publications`, `/current-research`, `/biophoton-lab-setup`, `/plant-electrophysiology`, `/polyhouse`, `/gallery`, and `/contact`.
2. WHEN a Visitor selects a menu item in the Site_Header, THE Router SHALL display the Page for that item without a full browser page reload.
3. THE Site_Header SHALL generate its menu items from the Navigation_Data.
4. WHILE a Page is displayed, THE Site_Header SHALL visually mark the menu item whose path matches the current route.
5. IF a Visitor requests a path that matches no route, THEN THE Router SHALL display a Not Found Page with a link to the Home Page.
6. WHEN a Visitor navigates to a new route, THE Router SHALL scroll the browser window to the top of the Page.
7. WHEN a Visitor opens a route URL directly in a Supported_Browser, THE Application SHALL display the Page for that route.
8. WHEN a Visitor opens a legacy WordPress path listed in the Introduction (for example `/about-ssasr/`), THE Router SHALL redirect the Visitor to the corresponding new route.
9. THE Site_Footer SHALL render related website links as external links that open in a new browser tab with the `rel` attribute value `noopener noreferrer`.
10. WHEN the Visitor selects a menu item whose target Page was not found on the existing site, THE Router SHALL display the Current Research Page.

### Requirement 5: Home Page

**User Story:** As a visitor, I want a home page that introduces the society, so that I understand its purpose and can reach key content.

#### Acceptance Criteria

1. THE Home Page SHALL display the hero carousel, the welcome text with a link to the About Page, the quotations, the news and events cards, a gallery teaser with a link to the Gallery Page, and a video teaser with a link to the Gallery Page.
2. WHILE the hero carousel is displayed, THE hero carousel SHALL provide previous and next controls.
3. WHEN a Visitor selects the previous or next control, THE hero carousel SHALL display the previous or next slide.
4. THE Home Page SHALL read all displayed text and images from Data_Modules.

### Requirement 6: Content Pages

**User Story:** As a visitor, I want each informational page to present the original website content, so that I get the same information as on the current site.

#### Acceptance Criteria

1. THE About Page SHALL display the registration details, the motivation text, and the remaining About text from the Data_Modules.
2. THE Members Page SHALL display the society members table and the patrons table.
3. THE Research Team Page SHALL display the research team table and the advisors table.
4. THE Research Projects Page SHALL display the descriptions of the two approved projects: plant behaviour study using Ultraweak Photon Emissions, and the Thought-to-Speech system.
5. THE Current Research Page SHALL display the research areas, the studied plant species, and the research facility descriptions.
6. THE Publications Page SHALL display the patent entry and the recently published paper entries, each with its link where one exists.
7. THE Biophoton Research and BPE Lab Setup Page SHALL display the laboratory visits (Meluna Research, The Netherlands, and Tohoku Institute of Technology, Sendai, Japan) with their dates, purposes, and photographs.
8. THE Plant Electrophysiological Experiments Page SHALL display the descriptive text and the experimental setup photograph.
9. THE Polyhouse Construction Page SHALL display the descriptive text and the polyhouse photograph.
10. THE Gallery Page SHALL display all Gallery_Items in the image gallery component and all video entries in the video player component.
11. WHEN a Visitor selects a Gallery_Item, THE Gallery Page SHALL display the full-size image with its caption.
12. WHEN a Visitor closes the full-size image, THE Gallery Page SHALL return to the gallery grid.
13. THE Contact Page SHALL display the contact details component, the chairman and secretary contact entries, and the Feedback_Form.

### Requirement 7: Feedback Form

**User Story:** As a visitor, I want to send feedback to the society, so that I can ask questions or share comments.

#### Acceptance Criteria

1. THE Feedback_Form SHALL provide fields for name, email, subject, and message.
2. THE Feedback_Form SHALL mark the name, email, and message fields as required.
3. IF a Visitor submits the Feedback_Form with an empty required field, THEN THE Feedback_Form SHALL display an error message next to each empty required field and send no submission.
4. IF a Visitor submits the Feedback_Form with an email value that is not a valid email address, THEN THE Feedback_Form SHALL display an invalid email message next to the email field and send no submission.
5. WHEN a Visitor submits the Feedback_Form with valid values, THE Feedback_Form SHALL call the submission handler passed as a prop with the name, email, subject, and message values.
6. WHEN the submission handler resolves successfully, THE Feedback_Form SHALL display a confirmation message and clear all fields.
7. IF the submission handler rejects, THEN THE Feedback_Form SHALL display an error message and keep the entered values.

### Requirement 8: Responsive Layout and Accessibility

**User Story:** As a visitor on any device, I want pages that are readable and usable, so that I can use the site on a phone, tablet, or desktop.

#### Acceptance Criteria

1. WHILE the viewport is a Mobile_Viewport, THE Site_Header SHALL replace the horizontal menu with a menu button that opens a drawer listing all Navigation_Data items.
2. WHEN a Visitor selects a menu item in the drawer, THE Site_Header SHALL close the drawer and the Router SHALL display the selected Page.
3. THE image gallery component SHALL display one column on a Mobile_Viewport and at least three columns on viewports 900 pixels wide or wider.
4. THE Application SHALL render every image with a non-empty alternative text taken from its Data_Module entry.
5. THE Site_Header menu items SHALL be reachable and operable with the keyboard alone.
6. THE Theme SHALL define text and background colors with a contrast ratio of at least 4.5:1.
7. THE Application SHALL display each Page without horizontal scrolling on viewports 320 pixels wide or wider.

### Requirement 9: Build, Static Assets, and Testing

**User Story:** As a developer, I want a reproducible build and automated tests, so that I can deploy the Application with confidence.

#### Acceptance Criteria

1. THE Application SHALL provide npm scripts named `start`, `build`, and `test`.
2. WHEN the `build` script runs, THE Application SHALL produce a static bundle that a web server can serve.
3. THE Application SHALL store images copied from the existing website in a local assets directory and reference them from Gallery_Items by relative path.
4. WHERE the Application is deployed under a sub-path, THE Application SHALL read the base path from a single configuration value.
5. THE Application SHALL include a test for each Component_Library component that renders the component with sample props.
6. THE Application SHALL include a test that renders each Page through the Router and checks that the Page heading is present.
7. THE Application SHALL include a test that checks that every Navigation_Data entry path matches a route defined in the Router.
8. FOR ALL Navigation_Data entries, rendering the Site_Header and then selecting the entry SHALL display the Page whose route equals the entry path (navigation round-trip property).
9. FOR ALL valid and invalid email strings, the email validation function SHALL return true if and only if the string has the form local-part, `@`, domain containing at least one `.` (validation property).
10. FOR ALL arrays of Gallery_Items, THE image gallery component SHALL render exactly as many images as the array contains (invariant property).
