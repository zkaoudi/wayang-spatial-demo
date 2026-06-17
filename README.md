# Apache Wayang Spatial Demo

A dockerized demo of [Apache Wayang](https://wayang.apache.org/) showcasing cross-platform spatial query execution across Java Streams and PostgreSQL.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- Git
- ~10 GB free disk space (the base image includes Hadoop, Spark, Flink, and Scala)

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/harrygav/wayang-demo.git
cd wayang-demo
git switch docker-fixes
git pull origin docker-fixes
```

### 2. Build the base image first

> ⚠️ This step is required. The app image depends on the base image, and Docker cannot build them in parallel.

```bash
docker build -f docker/Dockerfile.base -t wayang-demo-base:latest .
```

This will take **10–20 minutes** on the first run as it downloads Hadoop, Spark, Flink, Scala, and other dependencies.

### 3. Build and start all services

```bash
docker compose up -d --build
```

This starts the following services:

| Service       | URL / Port                          | Description                        |
|---------------|-------------------------------------|------------------------------------|
| Jupyter       | http://localhost:8888               | Notebooks for running Wayang jobs  |
| Wayang GUI    | http://localhost:3000               | Web UI for job submission and plans|
| Backend API   | http://localhost:4000               | Flask backend serving plan data    |
| PostgreSQL    | localhost:5432                      | Database with TPC-H data           |

---

## Running a Spatial Join Demo

### Prepare the datasets

Download the GeoJSON datasets into the `files/` folder (automatically mounted into the container at `/tmp/files/`):

```bash
curl -o files/populated_places.geojson \
  'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_50m_populated_places_simple.geojson'

curl -o files/countries.geojson \
  'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_50m_admin_0_countries.geojson'
```

### Run the spatial join notebook

1. Open http://localhost:8888
2. Open the `notebook-scala-tpch-hybrid.ipynb` notebook (or the relevant spatial notebook)
3. Use the following file paths in the notebook:
   - `/tmp/files/populated_places.geojson`
   - `/tmp/files/countries.geojson`
4. Run all cells

After execution, the logical and execution plans will be saved to `/tmp/explains/` inside the container.

---

## Viewing Plans in the GUI

1. Open http://localhost:3000
2. Click **Show Jobs** in the navbar
3. Use the icons in the table to view:
   - 🌳 Logical Plan
   - 🌲 Execution Plan
   - 🌴 Both Plans side by side
   - 🗺️ Execution Plan on a Map

---

## Customization

### Change the navbar color
Edit `wayang-gui/src/App.js`:
```javascript
primary: {
  main: '#1ABC9C', // change this hex code
}
```

### Change platform node colors
Edit `wayang-gui/src/pages/platforms/PlatformProperties.json`.

### Change the browser tab title
Edit `wayang-gui/public/index.html`:
```html
<title>Your Title Here</title>
```

### After any UI change, rebuild the frontend
```bash
docker compose exec app bash -c "cd /usr/src/app/wayang-gui && npm run build"
```
Then hard refresh the browser with `Cmd + Shift + R`.

---

## Replacing Default Plan Files

The GUI displays plans from `/tmp/explains/` inside the container. To replace them with custom plans:

```bash
# Copy your custom JSON into the container
docker compose exec app bash -c "cp /usr/src/app/wayang-gui/build/explain-logical.json /tmp/explains/job2-<timestamp>-logical.json"
docker compose exec app bash -c "cp /usr/src/app/wayang-gui/build/explain-execution.json /tmp/explains/job2-<timestamp>-execution.json"
```

No rebuild needed — just refresh the GUI.

---

## Stopping the Demo

```bash
docker compose down
```

To also remove volumes:
```bash
docker compose down -v
```
