# Social Image Gallery 📸

A beautiful, real-time social image gallery application built with Next.js, InstantDB, and Unsplash API. Users can browse stunning photos, like, react with emojis, comment, and see live activity from other users in real-time.

## ✨ Features

- 🖼️ **Infinite Image Gallery**: Browse beautiful images from Unsplash with infinite scroll
- 🔐 **Magic Link Authentication**: Passwordless authentication via email
- ❤️ **Like System**: Like your favorite images
- 😊 **Emoji Reactions**: React to images with custom emojis
- 💬 **Comments**: Add, edit, and delete comments on images
- 🔴 **Live Activity Feed**: Real-time notifications of other users' activities
- 📱 **Responsive Design**: Beautiful UI that works on all devices
- ⚡ **Real-time Updates**: Powered by InstantDB for instant synchronization

## 🏗️ Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **Styling**: Tailwind CSS 4, ShadcnUI components
- **Database**: InstantDB (real-time client-side database)
- **State Management**: Zustand
- **Image Source**: Unsplash API
- **Authentication**: InstantDB Magic Code Auth

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- Node.js 20.x or higher
- npm 11.x or higher (comes with Node.js)
- An Unsplash Developer account
- An InstantDB account

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd social-image
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Unsplash API

1. Go to [Unsplash Developers](https://unsplash.com/developers)
2. Create a new application
3. Copy your **Access Key**

### 4. Set Up InstantDB

You have two options:

#### Option A: Create a New InstantDB App

```bash
npx instant-cli init-without-files --title "Social Image Gallery"
```

This will output:

- An **App ID**
- An **Admin Token**

Save these credentials for the next step.

#### Option B: Use an Existing InstantDB App

If you already have an InstantDB app, you can pull the schema and permissions:

```bash
npx instant-cli pull --app YOUR_APP_ID --token YOUR_ADMIN_TOKEN --yes
```

### 5. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_INSTANT_APP_ID=your-instant-app-id
INSTANT_APP_ADMIN_TOKEN=your-instant-admin-token
NEXT_PUBLIC_UNSPLASH_ACCESS_KEY=your-unsplash-access-key
```

Replace the placeholders with your actual credentials.

### 6. Push Schema and Permissions to InstantDB

Push the database schema:

```bash
npm run db:push:schema
```

Push the permissions rules:

```bash
npm run db:push:perms
```

### 7. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 Application Workflow

### Authentication Flow

1. **Landing Page**: When you first visit the app, you'll see the authentication page
2. **Enter Display Name**: Provide your display name (this will be shown to other users)
3. **Enter Email**: Provide your email address
4. **Receive Magic Code**: Check your email for a 6-digit verification code
5. **Verify Code**: Enter the code to sign in
6. **Authenticated**: You're now logged in and can access all features

### Main Dashboard

Once authenticated, you'll see the main dashboard with:

#### Image Gallery

- **Masonry Layout**: Images displayed in a beautiful responsive masonry grid
- **Infinite Scroll**: Automatically loads more images as you scroll down
- **Image Cards**: Each card shows:
  - The image
  - Photographer name and profile link
  - Like count
  - Comment count
  - Reaction counts grouped by emoji

#### Image Interactions

Click on any image to open the detail dialog where you can:

1. **View Full Image**: See the image in high resolution
2. **Like/Unlike**: Click the heart button to like or unlike
3. **Add Reactions**: Click the smile button to choose from emoji reactions
   - Select an emoji to react
   - Click the same emoji again to remove your reaction
   - Change your reaction by selecting a different emoji
4. **View Comments**: See all comments from other users
5. **Add Comments**: Type in the comment box and click send
6. **Edit Comments**: Click the edit button on your own comments
7. **Delete Comments**: Click the delete button on your own comments
8. **Download Image**: Download the image to your device
9. **Visit Unsplash**: Open the image on Unsplash

#### Live Activity Feed

The live activity feed is accessible via the floating button in the bottom-right corner:

1. **Floating Button**: Shows a count badge of recent activities
2. **Real-time Notifications**: Floating cards appear when other users:
   - Like an image
   - Comment on an image
   - React with an emoji to an image
3. **Click Notification**: Click on a floating notification to view the image
4. **Expanded Feed**: Click the floating button to see all recent activities
5. **Activity Details**: Each activity shows:
   - User who performed the action
   - Type of action (like, comment, reaction)
   - Time elapsed since the action
   - Thumbnail of the image
   - Comment text (if applicable)

### User Profile

- **Display Name**: Shown in comments and activity feed
- **Avatar**: Generated from your email's first letter
- **Sign Out**: Available in the header menu

## 🗄️ Database Schema

The app uses InstantDB with the following entities:

### Entities

- **$users**: Built-in user entity with email, displayName, and avatarURL
- **images**: Unsplash images (read-only for users, managed via API)
- **likes**: User likes on images
- **reactions**: Emoji reactions on images
- **comments**: User comments on images

### Links

- **imageLikes**: Links likes to images
- **userLikes**: Links likes to users
- **imageReactions**: Links reactions to images
- **userReactions**: Links reactions to users
- **imageComments**: Links comments to images
- **userComments**: Links comments to users (author)

## 🔒 Permissions

The app implements granular permissions:

- **Images**: Everyone can view, but only admins can create/update/delete
- **Likes**: Authenticated users can create, only owners can delete
- **Reactions**: Authenticated users can create/update/delete their own
- **Comments**: Authenticated users can create, only authors can edit/delete
- **Users**: Everyone can view, users can only update their own profile

## 📜 Available Scripts

```bash
# Development
npm run dev          # Start development server with Turbopack

# Production
npm run build        # Build for production
npm start            # Start production server

# Linting
npm run lint         # Run ESLint

# Database Management
npm run db:push:schema   # Push schema changes to InstantDB
npm run db:push:perms    # Push permission changes to InstantDB
npm run db:pull          # Pull schema and permissions from InstantDB
```

## 🎨 Key Features Explained

### Real-time Synchronization

InstantDB provides automatic real-time synchronization:

- When any user likes, comments, or reacts, all connected clients see the update instantly
- No manual polling or refresh required
- Optimistic updates for instant UI feedback

### Infinite Scroll

The image gallery implements intersection observer for efficient infinite scrolling:

- Automatically loads more images when you scroll near the bottom
- Prevents duplicate images
- Shows loading states and error handling

### Activity Feed

The live activity feed tracks all user interactions:

- Filters out your own activities
- Shows only activities from other users
- Displays floating notifications for recent activities (last 5 seconds)
- Maintains a history of up to 50 recent activities
- Automatically fetches image data from Unsplash for thumbnails

### Comment System

Full-featured comment system with:

- Real-time updates
- Edit and delete capabilities
- Author attribution
- Timestamp display
- Permission checks (only authors can edit/delete)

## 🔧 Troubleshooting

### Images Not Loading

- Verify your `NEXT_PUBLIC_UNSPLASH_ACCESS_KEY` is correct
- Check that you haven't exceeded Unsplash API rate limits (50 requests/hour for demo apps)

### Authentication Issues

- Ensure `NEXT_PUBLIC_INSTANT_APP_ID` is correct
- Check your email spam folder for magic codes
- Verify InstantDB permissions are pushed correctly

### Real-time Updates Not Working

- Confirm `INSTANT_APP_ADMIN_TOKEN` is set correctly
- Check browser console for WebSocket connection errors
- Verify schema and permissions are pushed to InstantDB

### Database Errors

- Run `npm run db:pull` to sync your local schema with InstantDB
- Ensure all indexed fields in queries are defined in the schema
- Check that permissions allow the operation you're trying to perform

## 🌐 Environment Variables

| Variable                          | Required | Description                          |
| --------------------------------- | -------- | ------------------------------------ |
| `NEXT_PUBLIC_INSTANT_APP_ID`      | Yes      | Your InstantDB application ID        |
| `INSTANT_APP_ADMIN_TOKEN`         | Yes      | Your InstantDB admin token (for CLI) |
| `NEXT_PUBLIC_UNSPLASH_ACCESS_KEY` | Yes      | Your Unsplash API access key         |

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [InstantDB Documentation](https://instantdb.com/docs)
- [Unsplash API Documentation](https://unsplash.com/documentation)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 💬 Support

If you have any questions or run into issues:

- Check the troubleshooting section above
- Join the [InstantDB Discord](https://discord.gg/hgVf9R6SBm)
- Open an issue on GitHub

---

Built with ❤️ using Next.js and InstantDB
