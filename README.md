# Folio

Find your next favorite book. Folio searches millions of books through the Open Library API. Readers keep shelves and write reviews, curators publish reading lists, and admins moderate the community.

Built with Next.js (App Router), React, Tailwind CSS, and Zustand. The API is the `folio-server` repository (Node.js, Express, MongoDB).

## Pages

| Route | What it shows |
| --- | --- |
| `/` | Home: latest reviews, reading lists, and newest members for everyone; your shelves, lists, reviews, and people you follow when signed in |
| `/login`, `/register` | Sign in by username; register as a Reader or Curator |
| `/profile` | Your profile (sign in required), with private email and phone and an edit form |
| `/profile/{profileId}` | Anyone's public profile, with shelves, lists, reviews, following, and followers |
| `/search`, `/search?criteria=...` | Open Library search with results that survive a reload |
| `/details/{openLibraryWorkId}` | Book details from Open Library plus Folio reviews, ratings, shelves, and lists |
| `/lists/{listId}`, `/lists/new` | Reading lists; creating one is for curators |
| `/admin` | Admin dashboard: roles, members, and review moderation |

## Run locally

```
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_SERVER=http://localhost:4000
npm run dev
```
