# MongoBleed Test Environment

To test and understand the MongoBleed vulnerability (CVE-2025-14847), a minimal Node.js web application backed by a vulnerable MongoDB instance was implemented. The application is intentionally inefficient and designed to generate a high volume of database activity in order to increase the likelihood of residual memory exposure. Load is then generated using `locust`, simulating repeated user password reset workflows and producing sustained write-heavy operations against the database.

1. Clone this repo and build the environment
```bash
git clone git@github.com:0xPThree/mongobleed-test-environment.git
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
docker compose up --build
```

2. Clone and run **any** of the available MongoBleed script(s).
```bash
git clone https://github.com/Hamid-K/mongobleed.git
cd mongobleed
python3 mongobleed.py --host 127.0.0.1 --port 27017 --max-offset 15000 --loop
```

3. Simulate load.
```bash
locust -f traffic-sim.py --host http://127.0.0.1:3000 --users 20 --spawn-rate 2 --headless --run-time 2m
```

After running the MongoBleed script alongside the load simulator for several minutes, analysis of the resulting binary output should reveal fragments of sensitive JSON data.

![mongobleed-01](./images/mongobleed-01.png)
_Image 01: Canceling MongoBleed script._

![mongobleed-02](./images/mongobleed-02.png)
_Image 02: Raw memory output, grepping for "pass"._

![mongobleed-03](./images/mongobleed-03.png)
_Image 03: Parsed memory output._

