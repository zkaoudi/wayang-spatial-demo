from flask import Flask, request, jsonify, send_file, abort
from flask_cors import CORS
import subprocess
import pandas as pd
import os
import traceback
import re

app = Flask(__name__)
CORS(app)

SQL_FILE = '/tmp/test.sql'
CSV_FILE = '/tmp/out.csv'
PROPERTIES_FILE = 'file:/usr/src/app/demo.properties'
JOBS_DIR = '/tmp/explains'
FILENAME_PATTERN = re.compile(r'^job-?(?P<jobid>[\w.]+)-(?P<timestamp>\d+)-(?P<type>logical|execution)\.json$')


@app.route('/run', methods=['POST'])
def run_command():
    data = request.get_json()
    query = data.get('command')
    print(query)
    if not query:
        return "No SQL query provided", 400

    try:
        with open(SQL_FILE, 'w') as f:
            f.write(query)

        command = [
            '/opt/wayang/wayang-assembly/target/wayang-1.1.1-SNAPSHOT/bin/wayang-submit',
            '-ea',
            '-Xmx8g',
            'org.apache.wayang.api.sql.context.SqlContext',
            '-p', 'java,spark,postgres',
            '-q', SQL_FILE,
            '-o', CSV_FILE,
            '-c', PROPERTIES_FILE,
        ]

        subprocess.check_call(command)

        if not os.path.exists(CSV_FILE):
            return f"CSV output file not found: {CSV_FILE}", 404

        rows = []
        with open(CSV_FILE, 'r') as f:
            lines = [line.strip() for line in f if line.strip()]
            if not lines:
                return jsonify([])

            # Extract headers from the first row
            headers = [h.strip() for h in lines[0][1:-1].split(',')]

            # Process remaining rows
            for line in lines[1:]:
                if line.startswith('[') and line.endswith(']'):
                    content = line[1:-1]
                    values = [v.strip() for v in content.split(',')]
                    row = dict(zip(headers, values))
                    rows.append(row)


        return jsonify({
            "headers": headers,
            "rows": rows
        })


    except subprocess.CalledProcessError as e:
        return f"Wayang job failed:\n{e}", 500
    except Exception as ex:
        traceback.print_exc()
        return f"Unexpected error:\n{ex}", 500
    finally:
        # 4. Cleanup
        if os.path.exists(SQL_FILE):
            os.remove(SQL_FILE)
            #print("did not remove sql file")
        if os.path.exists(CSV_FILE):
            #os.remove(CSV_FILE)
            print("did not remove csv file")


@app.route('/jobs', methods=['GET'])
def list_jobs():
    jobs = {}

    for filename in os.listdir(JOBS_DIR):
        match = FILENAME_PATTERN.match(filename)
        
        if match:
            print(match.groups())
            jobId, timestamp, jobType = match.groups()
            jobs[timestamp] = {'id': timestamp}

    sorted_jobs = sorted(jobs.values(), key=lambda x: x['id'], reverse=True)

    return jsonify(sorted_jobs)



@app.route('/jobs/<job_id>/<plan_type>', methods=['GET'])
def get_job_plan(job_id, plan_type):
    if plan_type not in ['logical', 'execution']:
        return abort(400, 'Invalid plan type')

    for filename in os.listdir(JOBS_DIR):
        if filename.endswith(f"{job_id}-{plan_type}.json"):
            return send_file(os.path.join(JOBS_DIR, filename), mimetype='application/json')

    return abort(404, f"{plan_type} plan for job ID {job_id} not found")


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=4000)
