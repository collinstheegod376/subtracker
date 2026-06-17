#!/usr/bin/env python3
"""
Rate Limit Tester – Send multiple login requests to a local server.
Usage: python rate_limit_tester.py --url http://localhost:8080/login --users 10 --requests 50
"""

import requests
import argparse
import threading
import time
from collections import defaultdict
from datetime import datetime

# Global stats
stats = {
    "total": 0,
    "success": 0,      # 2xx responses
    "rate_limited": 0, # 429
    "other_errors": 0,
    "latencies": [],
}
lock = threading.Lock()

def send_login(url, username, password):
    """Send a single login POST request and update stats."""
    start = time.time()
    try:
        resp = requests.post(url, json={"username": username, "password": password}, timeout=5)
        duration = (time.time() - start) * 1000  # ms
        with lock:
            stats["total"] += 1
            stats["latencies"].append(duration)
            if resp.status_code == 429:
                stats["rate_limited"] += 1
            elif 200 <= resp.status_code < 300:
                stats["success"] += 1
            else:
                stats["other_errors"] += 1
    except Exception as e:
        with lock:
            stats["total"] += 1
            stats["other_errors"] += 1
            print(f"Request failed: {e}")

def worker(url, users, requests_per_user, delay_between):
    """Each user sends a sequence of requests with a small delay."""
    for i in range(requests_per_user):
        # Use a unique username per user to simulate different accounts
        username = f"testuser_{users}_{i}"
        send_login(url, username, "password123")
        if delay_between > 0:
            time.sleep(delay_between / 1000.0)  # convert ms to seconds

def main():
    parser = argparse.ArgumentParser(description="Test login rate limiting on a local server.")
    parser.add_argument("--url", required=True, help="Login endpoint URL (e.g. http://localhost:8080/login)")
    parser.add_argument("--users", type=int, default=5, help="Number of concurrent users (threads)")
    parser.add_argument("--requests", type=int, default=20, help="Requests per user")
    parser.add_argument("--delay", type=float, default=50, help="Delay between requests in milliseconds (per user)")
    parser.add_argument("--spoof-ip", action="store_true", help="Add random X-Forwarded-For header (only if your proxy respects it)")
    args = parser.parse_args()

    print(f"Starting test against {args.url}")
    print(f"Users: {args.users}, Requests/user: {args.requests}, Delay: {args.delay}ms")
    if args.spoof_ip:
        print("Note: X-Forwarded-For spoofing enabled – only works if your server uses that header.")

    threads = []
    start_time = time.time()

    for u in range(args.users):
        t = threading.Thread(target=worker, args=(args.url, u, args.requests, args.delay))
        t.start()
        threads.append(t)

    # Wait for all threads to finish
    for t in threads:
        t.join()

    elapsed = time.time() - start_time

    # Print summary
    print("\n=== RESULTS ===")
    print(f"Total requests sent:  {stats['total']}")
    print(f"Successful (2xx):     {stats['success']}")
    print(f"Rate limited (429):   {stats['rate_limited']}")
    print(f"Other errors:         {stats['other_errors']}")
    if stats["latencies"]:
        avg_lat = sum(stats["latencies"]) / len(stats["latencies"])
        print(f"Avg latency (ms):     {avg_lat:.2f}")
        print(f"Min/Max (ms):         {min(stats['latencies']):.2f} / {max(stats['latencies']):.2f}")
    print(f"Total time (s):        {elapsed:.2f}")
    print(f"Requests per second:   {stats['total'] / elapsed:.2f}")

if __name__ == "__main__":
    main()