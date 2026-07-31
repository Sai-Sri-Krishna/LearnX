from flask import Flask, render_template, jsonify, request, redirect, url_for, session
import mysql.connector
import json
from datetime import datetime
import db_config
import init_db

app = Flask(__name__, template_folder="templates", static_folder="static")
app.secret_key = "learnx_super_secret_session_key"

def get_db_connection():
    return mysql.connector.connect(
        host=db_config.MYSQL_HOST,
        user=db_config.MYSQL_USER,
        password=db_config.MYSQL_PASSWORD,
        database=db_config.MYSQL_DATABASE
    )

def get_full_db_state():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    # 1. Fetch Student Profile
    cursor.execute("SELECT * FROM users WHERE id = 'stu_001'")
    student_row = cursor.fetchone()
    student = {}
    if student_row:
        details = json.loads(student_row['details_json']) if student_row['details_json'] else {}
        student = {
            "id": student_row['id'],
            "name": student_row['name'],
            "email": student_row['email'],
            **details
        }
        
    # 2. Fetch Faculty Profile
    cursor.execute("SELECT * FROM users WHERE id = 'fac_001'")
    faculty_row = cursor.fetchone()
    faculty = {}
    if faculty_row:
        details = json.loads(faculty_row['details_json']) if faculty_row['details_json'] else {}
        faculty = {
            "id": faculty_row['id'],
            "name": faculty_row['name'],
            "email": faculty_row['email'],
            **details
        }

    # 3. Fetch Study Plan
    cursor.execute("SELECT * FROM study_plan")
    study_plan = cursor.fetchall()
    
    # 4. Fetch Assignments
    cursor.execute("SELECT * FROM assignments")
    assignments = cursor.fetchall()
    # Handle camelCase matching for dueDate and daysLeft from database column names
    for a in assignments:
        if 'dueDate' in a:
            a['dueDate'] = a.pop('dueDate')
        if 'daysLeft' in a:
            a['daysLeft'] = a.pop('daysLeft')
        if 'totalStudents' in a:
            a['totalStudents'] = a.pop('totalStudents')
        if 'avgScore' in a:
            a['avgScore'] = a.pop('avgScore')
        if 'desc_text' in a:
            a['desc'] = a.pop('desc_text')

    # 5. Fetch At Risk Students
    cursor.execute("SELECT * FROM at_risk_students")
    at_risk = cursor.fetchall()
    for s in at_risk:
        s['nudged'] = bool(s['nudged'])
        if 'rollNo' in s:
            s['rollNo'] = s.pop('rollNo')
        if 'lastActive' in s:
            s['lastActive'] = s.pop('lastActive')

    # 6. Fetch Chat History
    cursor.execute("SELECT * FROM chat_history ORDER BY id ASC")
    chat_history = cursor.fetchall()

    cursor.close()
    conn.close()
    
    return {
        "student": student,
        "faculty": faculty,
        "studyPlan": study_plan,
        "assignments": assignments,
        "atRiskStudents": at_risk,
        "chatHistory": chat_history
    }

# ── ROUTING ENDPOINTS ───────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html', db_state=get_full_db_state())

@app.route('/student-dashboard.html')
@app.route('/student-dashboard')
def student_dashboard():
    return render_template('student-dashboard.html', db_state=get_full_db_state())

@app.route('/faculty-dashboard.html')
@app.route('/faculty-dashboard')
def faculty_dashboard():
    return render_template('faculty-dashboard.html', db_state=get_full_db_state())

@app.route('/chatbot.html')
@app.route('/chatbot')
def chatbot():
    return render_template('chatbot.html', db_state=get_full_db_state())

@app.route('/quiz.html')
@app.route('/quiz')
def quiz():
    return render_template('quiz.html', db_state=get_full_db_state())

@app.route('/report.html')
@app.route('/report')
def report():
    return render_template('report.html', db_state=get_full_db_state())

@app.route('/profile.html')
@app.route('/profile')
def profile():
    return render_template('profile.html', db_state=get_full_db_state())

# ── API ENDPOINTS ───────────────────────────────────────────

@app.route('/api/profile', methods=['POST'])
def update_profile():
    data = request.json
    role = data.get("role", "student")
    
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    user_id = "fac_001" if role == "faculty" else "stu_001"
    
    # Fetch existing
    cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
    row = cursor.fetchone()
    if not row:
        return jsonify({"error": "User not found"}), 404
        
    details = json.loads(row['details_json']) if row['details_json'] else {}
    
    # Extract profile fields
    name = data.get("name", row['name'])
    email = data.get("email", row['email'])
    
    # Update other fields inside JSON
    updatable_fields = ["course", "semester", "rollNo", "institution", "bio", "studyGoal", "department", "subjects"]
    for f in updatable_fields:
        if f in data:
            details[f] = data[f]
            
    cursor.execute(
        "UPDATE users SET name = %s, email = %s, details_json = %s WHERE id = %s",
        (name, email, json.dumps(details), user_id)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/study-plan', methods=['POST'])
def add_study_item():
    item = request.json
    conn = get_db_connection()
    cursor = conn.cursor()
    
    item_id = item.get("id") or f"sp_{int(request.date.timestamp() * 1000) if hasattr(request, 'date') else mysql.connector.connect().cursor().execute('SELECT NOW()') or '123'}"
    # Let's generate a proper ID
    import time
    item_id = f"sp_{int(time.time() * 1000)}"
    
    cursor.execute(
        "INSERT INTO study_plan (id, time, subject, topic, duration, status, color) VALUES (%s, %s, %s, %s, %s, %s, %s)",
        (item_id, item['time'], item['subject'], item['topic'], int(item['duration']), item['status'], item['color'])
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True, "id": item_id})

@app.route('/api/study-plan/<item_id>', methods=['PUT'])
def update_study_item(item_id):
    data = request.json
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE study_plan SET status = %s WHERE id = %s",
        (data['status'], item_id)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/study-plan/<item_id>', methods=['DELETE'])
def delete_study_item(item_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM study_plan WHERE id = %s", (item_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/assignments', methods=['POST'])
def add_assignment():
    asgn = request.json
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM assignments")
    count = cursor.fetchone()[0]
    asgn_id = f"A{str(count + 1).zfill(3)}"
    
    # Calculate days left
    from datetime import datetime
    try:
        due = datetime.strptime(asgn['dueDate'], "%Y-%m-%d")
        days_left = (due - datetime.now()).days
    except:
        days_left = 5
        
    cursor.execute(
        "INSERT INTO assignments (id, title, subject, dueDate, daysLeft, totalStudents, submitted, graded, avgScore, status, desc_text) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
        (asgn_id, asgn['title'], asgn['subject'], asgn['dueDate'], days_left, 48, 0, 0, None, "active", asgn.get('desc', ''))
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True, "id": asgn_id})

@app.route('/api/assignments/<asgn_id>', methods=['DELETE'])
def delete_assignment(asgn_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM assignments WHERE id = %s", (asgn_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/nudge/<student_id>', methods=['POST'])
def nudge_student(student_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE at_risk_students SET nudged = TRUE WHERE id = %s", (student_id,))
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/chat', methods=['POST'])
def save_chat_msg():
    msg = request.json
    conn = get_db_connection()
    cursor = conn.cursor()
    
    import time
    msg_id = f"msg_{int(time.time() * 1000)}"
    time_str = datetime.now().strftime("%I:%M %p") if 'time' not in msg else msg['time']
    
    cursor.execute(
        "INSERT INTO chat_history (id, role, text, time) VALUES (%s, %s, %s, %s)",
        (msg_id, msg['role'], msg['text'], time_str)
    )
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True, "id": msg_id})

@app.route('/api/chat', methods=['DELETE'])
def clear_chat():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM chat_history")
    conn.commit()
    cursor.close()
    conn.close()
    return jsonify({"success": True})

if __name__ == '__main__':
    # Attempt initialization automatically on start
    try:
        init_db.init_database()
        print("Database checked/initialized successfully.")
    except Exception as e:
        print(f"Warning: Automatic database initialization failed: {e}")
        print("Please ensure MySQL is running and configuration is correct in db_config.py")
        
    app.run(port=8080, debug=True)
