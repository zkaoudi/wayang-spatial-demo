# Use Ubuntu as the base image
FROM wayang-demo-base:latest

# Avoid prompts from apt
ENV DEBIAN_FRONTEND=noninteractive

# Set the working directory in the container
WORKDIR /usr/src/app

# Install dependencies and tools: Node.js, Python, pip, curl, OpenJDK
ENV NODE_VERSION=14.17.0
ENV NVM_DIR=/root/.nvm

RUN curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.38.0/install.sh | bash && \
    . "$NVM_DIR/nvm.sh" && \
    nvm install "$NODE_VERSION" && \
    nvm use "$NODE_VERSION" && \
    nvm alias default "$NODE_VERSION"

# Add node and npm to path so the commands are available
ENV PATH="$NVM_DIR"/versions/node/v"$NODE_VERSION"/bin:"$PATH"

# Install Jupyter
RUN pip3 install jupyter flask flask-cors pandas

# Install IJava kernel for Java support
RUN curl -L https://github.com/SpencerPark/IJava/releases/download/v1.3.0/ijava-1.3.0.zip > ijava-kernel.zip && \
    unzip ijava-kernel.zip -d ijava-kernel && \
    cd ijava-kernel && \
    python3 install.py && \
    cd .. && \
    rm -rf ijava-kernel ijava-kernel.zip

# set ijava kernel to use 8gb
RUN cat <<EOF > /usr/local/share/jupyter/kernels/java/kernel.json
{
    "argv": [
        "java",
        "-Xmx16g",
        "-jar",
        "/usr/local/share/jupyter/kernels/java/ijava-1.3.0.jar",
        "{connection_file}"
    ],
    "display_name": "Java",
    "env": {},
    "interrupt_mode": "message",
    "language": "java"
}
EOF

# Install Almond for Scala support
RUN curl -Lo coursier https://git.io/coursier-cli && \
    chmod +x coursier && \
    #./coursier launch almond:0.10.9 --scala 2.12.11 -- --install && \
    ./coursier launch almond:0.14.1 --scala 2.12.18 -- --install && \
    rm -f almond && \
    rm -f

# Configure Almond (scala) kernel to allow illegal reflective accesses
RUN cat <<EOF > /root/.local/share/jupyter/kernels/scala/kernel.json
{
    "argv": [
        "java",
        "--add-opens=java.base/java.lang=ALL-UNNAMED",
		"--add-opens=java.base/java.lang.invoke=ALL-UNNAMED",   
        "--add-opens=java.base/java.nio=ALL-UNNAMED",
        "--add-opens=java.base/java.net=ALL-UNNAMED",
        "--add-opens=java.base/java.util=ALL-UNNAMED",
        "--add-opens=java.base/java.util.concurrent=ALL-UNNAMED",
        "--add-opens=java.base/sun.nio.ch=ALL-UNNAMED",
		"--add-opens=java.base/sun.security.util=ALL-UNNAMED",
		"--add-opens=java.base/sun.security.action=ALL-UNNAMED",
        "-Xmx16g",
        "-Dscala.usejavacp=true",
        "-Dalmond.verbose=true",
        "-jar",
        "/root/.local/share/jupyter/kernels/scala/launcher.jar",
        "--connection-file",
        "{connection_file}"
    ],
    "display_name": "Scala",
    "env": {},
    "interrupt_mode": "message",
    "language": "scala"
}
EOF


RUN git clone https://github.com/apache/incubator-wayang.git /opt/wayang

COPY ./demo.properties /opt/wayang/wayang-api/wayang-api-python/src/main/resources/wayang-api-python-defaults.properties
COPY ./demo.properties /opt/wayang/wayang-commons/wayang-core/src/main/resources/wayang-core-defaults.properties

RUN cd /opt/wayang \
    && cd python \
    && python3 -m pip install --upgrade build \
    && python3 -m build \
    && python3 -m pip install ./dist/pywy-0.7.1.tar.gz \
    && cd /opt/wayang \
    && mvn clean install -DskipTests -Drat.skip=true -Djacoco.skip=true -Dmaven.javadoc.skip=true \
    && mvn clean package -pl :wayang-assembly -Pdistribution \
    && cd wayang-assembly/target \
    && tar -xvf apache-wayang-assembly-*.tar.gz
    #&& cd wayang-1.1.0 \
    #&& echo "export WAYANG_HOME=$(pwd)" >> /root/.bashrc \
    #&& echo "export PATH=${PATH}:${WAYANG_HOME}/bin" >> /root/.bashrc \


# Copy the current directory contents into the container at /usr/src/app
COPY . .

# Install React app dependencies
# Assuming you have a package.json file in your React app
# RUN cd wayang-gui && npm install

# Make port 3000 available to the world outside this container for React
# Make port 8888 available for Jupyter
EXPOSE 3000
EXPOSE 8888
EXPOSE 4000

# Define environment variable
ENV NAME=World

# Run Jupyter notebook when the container launches
ENTRYPOINT ["/usr/src/app/start_servers.sh"]
