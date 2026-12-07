# JB Jabalpur Breaking — Modular Backend Architecture

Each domain module has its own dedicated **Model**, **Controller**, and **Route** file:

```text
backend/
├── package.json
├── .env.example
├── data/
│   └── db.json
└── src/
    ├── server.js
    ├── config/
    │   └── db.js
    ├── middleware/
    │   ├── auth.js
    │   └── http.js
    ├── models/
    │   ├── ad.model.js
    │   ├── article.model.js
    │   ├── audit.model.js
    │   ├── author.model.js
    │   ├── category.model.js
    │   ├── layout.model.js
    │   ├── location.model.js
    │   ├── media.model.js
    │   ├── page.model.js
    │   ├── redirect.model.js
    │   ├── settings.model.js
    │   ├── tag.model.js
    │   └── user.model.js
    ├── controllers/
    │   ├── ads.controller.js
    │   ├── articles.controller.js
    │   ├── audit.controller.js
    │   ├── auth.controller.js
    │   ├── authors.controller.js
    │   ├── categories.controller.js
    │   ├── layout.controller.js
    │   ├── locations.controller.js
    │   ├── media.controller.js
    │   ├── pages.controller.js
    │   ├── redirects.controller.js
    │   ├── settings.controller.js
    │   ├── tags.controller.js
    │   └── users.controller.js
    └── routes/
        ├── index.js
        ├── ads.routes.js
        ├── articles.routes.js
        ├── audit.routes.js
        ├── auth.routes.js
        ├── authors.routes.js
        ├── categories.routes.js
        ├── layout.routes.js
        ├── locations.routes.js
        ├── media.routes.js
        ├── pages.routes.js
        ├── redirects.routes.js
        ├── settings.routes.js
        ├── tags.routes.js
        └── users.routes.js
```

## Run Backend
```powershell
cd backend
npm start
```
Runs at `http://localhost:4000/api/health`.
