import mysql.connector
from mysql.connector import errorcode
import json
import db_config

def get_connection(include_db=True):
    try:
        return mysql.connector.connect(
            host=db_config.MYSQL_HOST,
            user=db_config.MYSQL_USER,
            password=db_config.MYSQL_PASSWORD,
            database=db_config.MYSQL_DATABASE if include_db else None
        )
    except mysql.connector.Error as err:
        if err.errno == errorcode.ER_ACCESS_DENIED_ERROR:
            print("Access denied: Check your MySQL username and password in db_config.py.")
        elif err.errno == errorcode.ER_BAD_DB_ERROR:
            print("Database does not exist.")
        else:
            print(f"Error connecting to MySQL: {err}")
        return None

def init_database():
    # 1. Connect without DB to create database
    conn = mysql.connector.connect(
        host=db_config.MYSQL_HOST,
        user=db_config.MYSQL_USER,
        password=db_config.MYSQL_PASSWORD
    )
    cursor = conn.cursor()
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS {db_config.MYSQL_DATABASE}")
    cursor.close()
    conn.close()

    # 2. Connect with DB to create tables
    conn = get_connection()
    if not conn:
        return False
    cursor = conn.cursor()

    # Create tables
    tables = {}
    
    tables['users'] = """
        CREATE TABLE IF NOT EXISTS users (
            id VARCHAR(50) PRIMARY KEY,
            role VARCHAR(20) NOT NULL,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) NOT NULL,
            details_json TEXT
        )
    """

    tables['study_plan'] = """
        CREATE TABLE IF NOT EXISTS study_plan (
            id VARCHAR(50) PRIMARY KEY,
            time VARCHAR(20) NOT NULL,
            subject VARCHAR(100) NOT NULL,
            topic VARCHAR(255) NOT NULL,
            duration INT NOT NULL,
            status VARCHAR(50) NOT NULL,
            color VARCHAR(20) NOT NULL
        )
    """

    tables['assignments'] = """
        CREATE TABLE IF NOT EXISTS assignments (
            id VARCHAR(50) PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            subject VARCHAR(100) NOT NULL,
            dueDate VARCHAR(50) NOT NULL,
            daysLeft INT NOT NULL,
            totalStudents INT NOT NULL,
            submitted INT NOT NULL,
            graded INT NOT NULL,
            avgScore INT,
            status VARCHAR(50) NOT NULL,
            desc_text TEXT
        )
    """

    tables['at_risk_students'] = """
        CREATE TABLE IF NOT EXISTS at_risk_students (
            id VARCHAR(50) PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            rollNo VARCHAR(50) NOT NULL,
            subject VARCHAR(100) NOT NULL,
            lastActive VARCHAR(50) NOT NULL,
            score INT NOT NULL,
            issue VARCHAR(255) NOT NULL,
            nudged BOOLEAN NOT NULL DEFAULT FALSE
        )
    """

    tables['chat_history'] = """
        CREATE TABLE IF NOT EXISTS chat_history (
            id VARCHAR(50) PRIMARY KEY,
            role VARCHAR(20) NOT NULL,
            text TEXT NOT NULL,
            time VARCHAR(20) NOT NULL
        )
    """

    for table_name, table_sql in tables.items():
        try:
            print(f"Creating table {table_name}... ", end="")
            cursor.execute(table_sql)
            print("OK")
        except mysql.connector.Error as err:
            print(err.msg)

    # Seed mock data if tables are empty
    # Check users
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        print("Seeding default data...")
        
        # User details
        student_details = {
            "course": "B.Tech Computer Science",
            "semester": 5,
            "rollNo": "CS21B047",
            "institution": "Indian Institute of Technology",
            "bio": "Passionate about Data Structures, AI, and Distributed Systems.",
            "streak": 14,
            "totalXP": 4820,
            "rank": 12,
            "studyGoal": "Master AVL Trees & DP before Mid-Terms"
        }
        faculty_details = {
            "department": "Computer Science",
            "subjects": ["Data Structures", "Algorithms", "Database Systems"],
            "totalStudents": 142
        }
        
        cursor.execute(
            "INSERT INTO users (id, role, name, email, details_json) VALUES (%s, %s, %s, %s, %s)",
            ("stu_001", "student", "Arjun Sharma", "arjun.sharma@learnx.edu", json.dumps(student_details))
        )
        cursor.execute(
            "INSERT INTO users (id, role, name, email, details_json) VALUES (%s, %s, %s, %s, %s)",
            ("fac_001", "faculty", "Dr. Priya Menon", "priya.menon@learnx.edu", json.dumps(faculty_details))
        )

        # Study plan
        study_plan = [
            ("sp_1", "09:00 AM", "Data Structures", "AVL Trees & Rotations", 60, "completed", "#6C63FF"),
            ("sp_2", "10:30 AM", "Algorithms", "Dynamic Programming — Knapsack", 90, "in-progress", "#00D9A5"),
            ("sp_3", "12:00 PM", "Database Systems", "Normalization (3NF, BCNF)", 60, "upcoming", "#FF6B6B"),
            ("sp_4", "02:00 PM", "Operating Systems", "Process Scheduling Algorithms", 75, "upcoming", "#F59E0B"),
            ("sp_5", "04:00 PM", "Computer Networks", "TCP/IP Model & Protocols", 60, "upcoming", "#3B82F6")
        ]
        cursor.executemany(
            "INSERT INTO study_plan (id, time, subject, topic, duration, status, color) VALUES (%s, %s, %s, %s, %s, %s, %s)",
            study_plan
        )

        # Assignments
        assignments = [
            ("A001", "Implement a Binary Search Tree", "Data Structures", "2026-08-02", 2, 48, 35, 20, 72, "active", "Write clean C++/Java code implementing BST insertion, deletion, and tree traversals."),
            ("A002", "DP Problem Set — 5 Questions", "Algorithms", "2026-08-05", 5, 52, 28, 0, None, "active", "Solve 5 DP problems: 0/1 Knapsack, LCS, LIS, Coin Change, Edit Distance."),
            ("A003", "ER Diagram for Library System", "Database Systems", "2026-07-28", -2, 46, 44, 44, 81, "closed", "Design ER diagram identifying key entities, relationships, cardinalities, and constraints."),
            ("A004", "Process Scheduling Simulation", "Operating Systems", "2026-08-10", 10, 48, 10, 0, None, "active", "Simulate FCFS, SJF, Round Robin scheduling algorithms in Python or C."),
            ("A005", "TCP/IP Protocol Analysis Report", "Computer Networks", "2026-08-15", 15, 45, 5, 0, None, "active", "Use Wireshark to capture and analyze TCP 3-way handshake and HTTP packets.")
        ]
        cursor.executemany(
            "INSERT INTO assignments (id, title, subject, dueDate, daysLeft, totalStudents, submitted, graded, avgScore, status, desc_text) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
            assignments
        )

        # At risk
        at_risk = [
            ("ar_1", "Rahul Verma", "CS21B023", "Data Structures", "5 days ago", 38, "Low quiz scores, missed 3 sessions", False),
            ("ar_2", "Sneha Patel", "CS21B031", "Algorithms", "3 days ago", 42, "Incomplete assignments, attendance 60%", False),
            ("ar_3", "Karan Mehta", "CS21B015", "Operating Systems", "7 days ago", 30, "No submissions in 2 weeks", False),
            ("ar_4", "Divya Singh", "CS21B038", "Database Systems", "2 days ago", 45, "Struggling with normalization concepts", False)
        ]
        cursor.executemany(
            "INSERT INTO at_risk_students (id, name, rollNo, subject, lastActive, score, issue, nudged) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
            at_risk
        )
        
        conn.commit()
        print("Mock data seeded successfully!")

    cursor.close()
    conn.close()
    return True

if __name__ == "__main__":
    init_database()
