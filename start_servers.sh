#!/bin/bash

export WAYANG_HOME=/opt/wayang/wayang-assembly/target/wayang-1.1.1-SNAPSHOT

bash create_test_job_jsons.sh

mkdir -p /tmp/explains/
pip install numpy==1.20.3
python3 backend.py &

# Start Jupyter Notebook server in the background with additional settings for embedding
jupyter notebook --ip=0.0.0.0 --port=8888 --no-browser --allow-root --NotebookApp.token='' --NotebookApp.password='' \
--NotebookApp.tornado_settings="{'headers':{'Content-Security-Policy':\"frame-ancestors 'self' http://localhost:3000\"}}" &

# Start React development server in the foreground
cd /usr/src/app/wayang-gui
(/opt/wayang/wayang-assembly/target/wayang-1.1.1-SNAPSHOT/bin/wayang-submit org.apache.wayang.api.json.Main 8080 &) && npm install && npm run start
