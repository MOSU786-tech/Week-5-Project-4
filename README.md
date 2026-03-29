# Week 5 Project 4 - Apple Launchpad

Submitted by: Mohammad Sultan

## Overview

Apple Launchpad is a discovery web app built with React + Vite. Each time the user clicks Discover, the app fetches Apple product data from an API, shows one random product with matching details, and lets users ban attributes to shape future results.

## Required Features Checklist

- [x] A button triggers a new API fetch request on click.
- [x] The app displays at least three consistent attributes and one image from JSON data.
- [x] One API result is shown at a time.
- [x] Displayed attributes match the displayed image/result.
- [x] At least one image appears per result (with safe fallback handling).
- [x] Results appear random to the user on each Discover click.
- [x] At least one displayed attribute is clickable.
- [x] Clicking an attribute adds it to a visible ban list.
- [x] Clicking a banned value removes it from the ban list.
- [x] Banned attribute values are filtered out from future results.

## Stretch Features Implemented

- [x] Multiple clickable attributes can be added to the ban list.
- [x] Session history of previously displayed results is stored.
- [x] Dedicated history section displays prior images/attributes.
- [x] History updates on every Discover click.

## Demo GIF / Video Walkthrough

[![Week 5 Project 4 Walkthrough](./week-5-project-4-walkthrough.gif)](https://raw.githubusercontent.com/MOSU786-tech/Week-5-Project-4/main/week-5-project-4-walkthrough.gif)

## Technologies Used

- React
- Vite
- JavaScript (ES6+)
- CSS
- DummyJSON API

## API

- Endpoint used: https://dummyjson.com/products?limit=200
- The app filters results to Apple products and applies ban-list constraints before rendering.

## How to Run Locally

1. Install dependencies:
   npm install
2. Start the dev server:
   npm run dev
3. Build for production:
   npm run build

## Notes

- Main app code is in src/App.jsx.
- The project includes legacy files from earlier plain HTML/JS setup (script.js, style.css), but the active app is the React version.
