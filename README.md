# Personal Portfolio Website

This is my personal portfolio website, built to showcase my background, skills, projects, education and professional experience.

The website also includes an admin dashboard where I can update portfolio content, manage messages, upload documents and maintain my profile without editing the code every time.

## Built With

**Frontend**
- React
- Vite
- Tailwind CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Other Services**
- Cloudinary for image and document storage
- Vercel for frontend hosting
- Render for backend hosting

## Getting Started

To run the project locally, make sure you have the following installed:

- Node.js 20.19+ or 22.12+
- MongoDB (local installation or MongoDB Atlas)
- A Cloudinary account (required for media uploads)

### Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/personal-portfolio.git
cd personal-portfolio
```

Install the project dependencies:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

### Environment Setup

Create a `.env` file inside the `server` directory.

Add the following environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Use your own credentials. Do not commit your `.env` file to GitHub.

### Create the Admin Account

Run:

```bash
npm run seed:admin
```

This creates or updates the administrator account using the credentials in your environment file.

Your personal portfolio information and acknowledgement entries can be added through the admin dashboard.

### Run the Application

Start the frontend and backend:

```bash
npm run dev
```

Open the website:

```text
http://localhost:5173
```

The admin login page is available at:

```text
http://localhost:5173/admin/login
```

## Media Management

I use Cloudinary to store portfolio images, CVs, certificates and other documents.

The backend handles authenticated uploads, while the frontend displays the stored media.

A few things worth knowing:

- New uploads are stored in the existing Cloudinary `portfolio` folder.
- Existing Cloudinary assets are retained.
- JPEG, PNG, WebP, PDF and SVG files are supported.
- The maximum upload size is 8 MB.
- Documents can be opened for preview or downloaded separately.

PDF delivery settings may need to be enabled in Cloudinary for browser previews to work correctly.

## Deployment

The application is set up for deployment using Vercel and Render.

### Frontend – Vercel

The React application is deployed from the `client` directory.

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

The existing `client/vercel.json` handles API requests and frontend routes.

The API proxy currently points to:

```text
https://portfolio-tlfq.onrender.com/api
```

If the backend URL changes, update the rewrite configuration.

### Backend – Render

The Express API is configured for Render using the root `render.yaml` file.

The backend requires the following environment variables:

- `MONGODB_URI`
- `CLIENT_ORIGIN`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD` (when creating or updating the admin account)
- `SESSION_COOKIE_SAME_SITE`

Keep all private credentials on the backend. Cloudinary API secrets and database credentials should never be added to frontend environment variables.

The application uses the existing MongoDB records and Cloudinary assets. Deployment does not require uploading the existing media again.

### Checking Existing Media

After deployment, the media checker can be used to verify that existing Cloudinary images and documents are still accessible.

Run:

```bash
npm run check:media --prefix server -- https://your-api-host.example/api
```

The script checks stored media URLs and tests document preview and download responses.

It does not upload, modify or delete existing assets.

## API Routes

Some of the main API endpoints include:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/public/portfolio` | Load published portfolio content |
| POST | `/api/contact` | Submit a contact message |
| POST | `/api/auth/login` | Admin login |
| GET | `/api/auth/me` | Check admin session |
| POST | `/api/auth/logout` | Admin logout |
| GET | `/api/admin/dashboard` | Dashboard information |
| GET/POST | `/api/admin/:resource` | Manage portfolio content |
| GET | `/api/admin/messages` | Manage contact messages |
| POST | `/api/admin/uploads` | Upload media to Cloudinary |

## Project Notes

This project is still evolving as I continue improving the design, adding features and preparing it for production.

Feedback and suggestions are welcome.