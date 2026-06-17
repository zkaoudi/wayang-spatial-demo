# Define the image name
IMAGE_NAME=wayang-demo

# Define default make action
all: build

# Define how to build the Docker image
build:
	docker build -t $(IMAGE_NAME) .

# Define how to run the Docker container
run:
	docker run -p 3000:3000 -p 8888:8888 $(IMAGE_NAME)

# Define how to stop the Docker container specifically running the wayang-demo image
stop:
	docker stop $(shell docker ps -q --filter ancestor=$(IMAGE_NAME))

# Define how to remove the Docker image
clean:
	docker rmi $(IMAGE_NAME)

# Help command to display available commands
help:
	@echo "Available commands:"
	@echo "  build  - Build the Docker image $(IMAGE_NAME)"
	@echo "  run    - Run the Docker container"
	@echo "  stop   - Stop the specific Docker container running the image $(IMAGE_NAME)"
	@echo "  clean  - Remove the Docker image $(IMAGE_NAME)"
	@echo "  help   - Display this help"
