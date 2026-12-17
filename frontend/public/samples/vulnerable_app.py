"""A deliberately insecure example used to test PySentinel. Never run or deploy this file."""

import hashlib
import os
import pickle
import sqlite3
import subprocess

import requests
import yaml
from flask import Flask, request

app = Flask(__name__)

API_KEY = "not-a-real-key-1234567890"


@app.route("/calc")
def calc():
    return str(eval(request.args["expr"]))


@app.route("/ping")
def ping():
    host = request.args["host"]
    subprocess.run("ping -c 1 " + host, shell=True)
    os.system("nslookup " + host)
    return "done"


@app.route("/load", methods=["POST"])
def load():
    obj = pickle.loads(request.data)
    config = yaml.load(request.form["config"], Loader=yaml.Loader)
    return str(obj) + str(config)


@app.route("/user")
def user():
    conn = sqlite3.connect("app.db")
    name = request.args["name"]
    rows = conn.execute(f"SELECT * FROM users WHERE name = '{name}'").fetchall()
    return str(rows)


def store_password(password):
    return hashlib.md5(password.encode()).hexdigest()


def fetch_report(url):
    return requests.get(url, headers={"Authorization": API_KEY}, verify=False).text


if __name__ == "__main__":
    app.run(debug=True)
