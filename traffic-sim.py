from locust import HttpUser, task, between
import time

class WebUser(HttpUser):
    wait_time = between(0.1, 0.5)

    @task
    def reset_password(self):
        with self.client.post(
            "/auth/reset-password",
            json={},
            headers={
                "Content-Type": "application/json",
                "User-Agent": "PasswordResetBot/1.0"
            },
            catch_response=True,
            timeout=20
        ) as response:
            if response.status_code != 200:
                response.failure(response.text)
