# LearnX — AI-Powered Adaptive Learning Platform (Flask + MySQL)

LearnX is an intelligent academic dashboard designed for B.Tech Computer Science students and faculty. It features automated study plans, an offline-capable AI Mentor, quizzes, progress tracking, and a comprehensive faculty dashboard.

## Tech Stack
* **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), JavaScript (ES6)
* **Backend**: Python (Flask)
* **Database**: MySQL

---

## Installation & Setup

### 1. Install Python Dependencies
Install the required Python libraries using pip:
```bash
pip install -r requirements.txt
```

### 2. Database Configuration
1. Ensure your local MySQL server (e.g., XAMPP, WampServer, or direct MySQL service) is running.
2. Open `db_config.py` in the root directory and update your MySQL connection details if necessary:
   ```python
   MYSQL_HOST = "localhost"
   MYSQL_USER = "YOUR_MYSQL_USERNAME"      # Default: "root"
   MYSQL_PASSWORD = "YOUR_MYSQL_PASSWORD"  # Default: ""
   ```

### 3. Initialize and Seed the Database
Run the setup script to automatically create the `learnx` database, build all schemas, and seed it with initial mock data (profiles, study plans, assignments, and chat logs):
```bash
python init_db.py
```

### 4. Run the Server
Launch the Flask development server:
```bash
python app.py
```

Now open [http://localhost:8080](http://localhost:8080) in your web browser.

---

## Project Structure
* `app.py`: Main Flask application containing routes and API endpoints.
* `db_config.py`: MySQL connection credentials.
* `init_db.py`: Database schema creator and seeder script.
* `templates/`: HTML views rendered by Jinja2.
* `static/`: CSS styling, fonts, and client-side JavaScript controllers.
