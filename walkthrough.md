# Walkthrough - SkillHub Coding Platform Project

The React + Spring Boot coding platform has been successfully renamed to **SkillHub**, enhanced with premium features, and packaged into a single project folder on your Desktop.

## Completed Features

### 1. SkillHub Homepage (Root Path `/`)
* **Header Nav**: Integrates the customized `logo.png` and logo title "**SKILLHUB**" (with styled colors) alongside secondary green buttons for "Login" and "Create Free Account".
* **Hero Panel Layout**:
  * **Left Side**: Includes the branding badge: "🚀 India's Smart Coding Platform", three giant headings: "Learn.", "Practice." (colored in a clean gradient), "Get Hired.", description texts, and "Start Coding" / "Explore Problems" links.
  * **Right Side**: Renders the desktop mockup wallpaper (`wallpaper.png`) with smooth rounded corners and clean box shadows.

### 2. Premium Light & Dark Dashboard Themes
* Added a theme toggler (Sun / Moon icon) to the top navigation bar.
* Leverages custom CSS variables to switch backgrounds, card colors, text styling, and active highlight indicators dynamically between a sleek dark theme and a clean light theme.
* Selection is persisted automatically using local storage.

### 3. Direct Database Authentication (No Mock Placeholder)
* The Spring Boot backend's `/api/auth/login` endpoint now returns the complete `User` entity, passing the database-configured name (e.g. Divya, Radha, Priya) directly to the UI.
* This eliminates the offline mock fallback (which used to show "John Doe") and integrates directly with your active MySQL schema.

### 4. Automatic Database Seeding
* Implemented a `CommandLineRunner` seeder in `WebPlatformApplication.java`.
* On startup, if a user has zero submissions, the seeder automatically inserts an **Accepted** java code solution for the **Two Sum** problem, incrementing their `solvedCount` to `1` and `score` to `10`. This ensures that their user dashboards display solved metrics immediately upon first login.
* Seeds default problems ("Two Sum" and "Reverse Linked List") if the `problems` table is empty.

### 5. Mini-Leaderboard Widget
* Added a "Top Solvers" section to the User Dashboard Home page, showing a list of platform users sorted by their score/solved counts.

### 6. Forced Port 3000
* Added a `.env` configuration file setting `PORT=3000` to prevent React from shifting to port `3001` if port `3000` is temporarily blocked by zombie processes.

---

## Desktop Project Packaging
The entire synchronized workspace is located on your active Windows Desktop under:
📂 `C:\Users\SS\OneDrive\Desktop\Divya Dasari Project`

Under this folder, you will find:
* `web-platform/`: The Maven Spring Boot backend.
* `web-platform-ui/`: The React frontend codebase.

---

## How to Start the App (From Desktop)

### 1. Launch Spring Boot API
Open a terminal in the backend directory and run:
```powershell
cd "C:\Users\SS\OneDrive\Desktop\Divya Dasari Project\web-platform"
.\mvnw.cmd spring-boot:run
```

### 2. Launch React Frontend
Open a second terminal window, install dependencies, and start the hot dev server:
```powershell
cd "C:\Users\SS\OneDrive\Desktop\Divya Dasari Project\web-platform-ui"
npm install
npm start
```
Browser will launch the SkillHub portal at `http://localhost:3000`.
