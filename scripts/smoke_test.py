"""Calls every server action the screens use, against a running server, and reports what fails."""
import json, sys, time, datetime, urllib.request, urllib.error

BASE = 'http://localhost:8080'
TOKEN = None
fails, passes = [], 0
today = datetime.date.today().isoformat()
now = datetime.datetime.now().replace(microsecond=0).isoformat()


def call(method, path, body=None, expect=(200, 201, 204), label=None):
    global passes
    url = BASE + path
    req = urllib.request.Request(url, method=method, data=None if body is None else json.dumps(body).encode())
    req.add_header('Content-Type', 'application/json')
    if TOKEN:
        req.add_header('Authorization', 'Bearer ' + TOKEN)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            status, raw = r.status, r.read()
    except urllib.error.HTTPError as e:
        status, raw = e.code, e.read()
    try:
        data = json.loads(raw) if raw else None
    except ValueError:
        data = raw[:80]
    if status in expect:
        passes += 1
    else:
        fails.append(f'{label or method + " " + path}: HTTP {status} {str(data)[:300]}')
    return data if status in expect else None


def check(label, got, want):
    global passes
    if got == want:
        passes += 1
    else:
        fails.append(f'{label}: expected {want!r}, got {got!r}')


def api(method, path, body=None, **kw):
    return call(method, '/api/v1' + path, body, **kw)


def ident(x):
    return (x or {}).get('id', 'missing')


for _ in range(90):
    try:
        urllib.request.urlopen(BASE + '/', timeout=2)
        break
    except Exception:
        time.sleep(2)

for page in ['/', '/today', '/tasks', '/more/calendar', '/more/settings']:
    call('GET', page)

user = {'email': 'smoke@example.com', 'password': 'smoke-pass-123', 'fullName': 'Smoke Test'}
r = api('POST', '/auth/register', user)
r = api('POST', '/auth/login', user)
TOKEN = (r or {}).get('token') or (r or {}).get('accessToken')
api('GET', '/auth/me')
api('POST', '/auth/login', {**user, 'password': 'wrong-pass'}, expect=(400, 401), label='wrong password is refused')

d0 = api('GET', '/dashboard/unified') or {}
check('empty account scores 0', d0.get('productivityScore'), 0)

# reminders
ev = api('POST', '/events', {'title': 'Exam', 'date': today, 'time': '09:30', 'type': 'EXAM', 'repeatsYearly': False})
api('POST', '/events', {'title': 'Birthday', 'date': today, 'type': 'BIRTHDAY', 'repeatsYearly': True})
check('reminders are listed', len(api('GET', '/events') or []), 2)
api('DELETE', f'/events/{ident(ev)}')

# tasks
t = api('POST', '/tasks', {'title': 'Pay bill', 'category': 'FINANCE', 'priority': 'HIGH', 'dueDate': today,
                           'scheduledTime': '10:30', 'monetaryRewardAmount': 50,
                           'subtasks': [{'title': 'find bill', 'completed': False}]})
api('POST', '/tasks', {'title': 'Daily stretch', 'dueDate': today, 'recurringRule': 'DAILY'})
api('GET', '/tasks')
for f in ['today', 'upcoming', 'overdue', 'completed']:
    api('GET', f'/tasks?filter={f}')
api('GET', '/tasks?search=bill')
api('GET', '/tasks?category=FINANCE&priority=HIGH')
api('GET', f'/tasks/{ident(t)}')
api('PUT', f'/tasks/{ident(t)}', {'title': 'Pay power bill', 'dueDate': today, 'monetaryRewardAmount': 50,
                                   'subtasks': [{'title': 'find bill', 'completed': True}]})
api('PATCH', f'/tasks/{ident(t)}/complete')
s = api('GET', '/rewards/summary')
check('completing a task earns its reward', float((s or {}).get('availableMonetaryBalance', -1)), 50.0)
d = api('POST', f'/tasks/{ident(t)}/duplicate')
api('PATCH', f'/tasks/{ident(d)}/postpone?days=2')
api('DELETE', f'/tasks/{ident(d)}')

# goals
g = api('POST', '/goals', {'title': 'Read 12 books', 'horizon': 'YEARLY', 'goalType': 'MEASURABLE', 'startDate': today,
                           'targetValue': 12, 'currentValue': 0, 'unit': 'books', 'milestones': [{'title': 'First', 'completed': False}]})
api('GET', '/goals'); api('GET', '/goals?horizon=YEARLY'); api('GET', f'/goals/{ident(g)}')
api('PUT', f'/goals/{ident(g)}', {'title': 'Read 10 books', 'horizon': 'YEARLY', 'goalType': 'MEASURABLE', 'startDate': today, 'targetValue': 10, 'milestones': [{'title': 'Second', 'completed': True}]})
api('PATCH', f'/goals/{ident(g)}/progress', {'currentValue': 3})
api('POST', '/tasks', {'title': 'Read chapter', 'linkedGoalId': ident(g)})
api('DELETE', f'/goals/{ident(g)}', label='delete a goal that has a task')

# habits
h = api('POST', '/habits', {'name': 'Read', 'frequency': 'DAILY'})
x = api('POST', f'/habits/{ident(h)}/toggle?date={today}')
check('habit ticked', (x or {}).get('completedToday'), True)
x = api('POST', f'/habits/{ident(h)}/toggle?date={today}')
check('habit unticked', (x or {}).get('completedToday'), False)
api('PUT', f'/habits/{ident(h)}/status?status=PAUSED'); api('PUT', f'/habits/{ident(h)}/status?status=ACTIVE')
api('GET', '/habits')

# health
for body in [{'logType': 'EXERCISE', 'workoutType': 'Run', 'durationMinutes': 30}, {'logType': 'WATER', 'waterMl': 500},
             {'logType': 'SLEEP', 'sleepHours': 7.5}, {'logType': 'WEIGHT', 'weightKg': 70.5}]:
    hl = api('POST', '/health', {'logDate': today, **body}, label='health ' + body['logType'])
api('GET', '/health'); api('GET', f'/health?date={today}'); api('DELETE', f'/health/{ident(hl)}')

# education
api('POST', '/education/subjects', {'name': 'Java'})
api('GET', '/education/subjects')
ss = api('POST', '/education/sessions', {'startTime': now, 'durationMinutes': 45, 'notes': 'JPA'})
api('GET', '/education/sessions')
c = api('POST', '/education/courses', {'title': 'Spring'})
api('PUT', f'/education/courses/{ident(c)}/progress?progress=40'); api('GET', '/education/courses')
e = api('POST', '/education/exams', {'title': 'Cert', 'examDate': today})
api('PUT', f'/education/exams/{ident(e)}/complete'); api('GET', '/education/exams')
api('DELETE', f'/education/courses/{ident(c)}'); api('DELETE', f'/education/exams/{ident(e)}'); api('DELETE', f'/education/sessions/{ident(ss)}')

# projects and reviews
p = api('POST', '/projects', {'name': 'Portfolio', 'deadline': today})
pt = api('POST', '/tasks', {'title': 'Step one', 'projectId': ident(p)})
api('POST', '/tasks', {'title': 'Step two', 'projectId': ident(p)})
api('PATCH', f'/tasks/{ident(pt)}/complete')
pr = [q for q in (api('GET', '/projects') or []) if q.get('id') == ident(p)]
check('project progress follows its tasks', [q.get('progressPercentage') for q in pr], [50.0])
api('DELETE', f'/projects/{ident(p)}')
api('POST', '/reviews', {'reviewType': 'DAILY', 'reviewDate': today, 'wentWell': 'a', 'productivityScore': 4})
api('POST', '/reviews', {'reviewType': 'DAILY', 'reviewDate': today, 'toImprove': 'b'}, label='second review same day')
api('GET', '/reviews')

# rewards and wishlist
api('GET', '/rewards/transactions')
rt = api('POST', '/rewards/targets', {'title': 'Headphones', 'targetType': 'MONETARY_SAVINGS', 'targetAmount': 2000})
api('GET', '/rewards/targets')
api('POST', '/rewards/redeem', {'amount': 10, 'description': 'coffee'})
api('POST', '/rewards/redeem', {'amount': 99999, 'description': 'too much'}, expect=(400,), label='overspending rewards is refused')
api('POST', '/rewards/adjust', {'amount': 5, 'reason': 'bonus'})
api('DELETE', f'/rewards/targets/{ident(rt)}')
b = api('POST', '/bucket-list', {'name': 'Trip', 'estimatedPrice': 5000})
api('GET', '/bucket-list'); api('GET', '/bucket-list?status=WANT'); api('GET', f'/bucket-list/{ident(b)}')
api('PUT', f'/bucket-list/{ident(b)}', {'name': 'Goa trip', 'estimatedPrice': 6000})
api('GET', '/bucket-list/total-pending-cost'); api('PATCH', f'/bucket-list/{ident(b)}/purchase'); api('DELETE', f'/bucket-list/{ident(b)}')

# finance
acc = api('POST', '/finance/accounts', {'name': 'Savings', 'institution': 'Bank', 'accountType': 'SAVINGS', 'openingBalance': 1000, 'accountNumber': '123456789'})
api('GET', '/finance/accounts'); api('GET', f'/finance/accounts/{ident(acc)}')
cats = api('GET', '/finance/categories') or []
check('default categories exist', len(cats) > 5, True)
bud = api('POST', '/finance/budgets', {'name': 'Food', 'categoryId': 'sys-food', 'amountLimit': 500, 'periodType': 'MONTHLY'})
api('POST', '/finance/budgets', {'name': 'Everything', 'amountLimit': 5000, 'periodType': 'MONTHLY'})
tx = api('POST', '/finance/transactions', {'description': 'Lunch', 'amount': 100, 'transactionType': 'EXPENSE', 'paymentMethod': 'UPI', 'categoryId': 'sys-food', 'sourceAccountId': ident(acc)})
a = api('GET', f'/finance/accounts/{ident(acc)}')
check('expense lowers the balance', float((a or {}).get('currentBalance', -1)), 900.0)
budgets = api('GET', '/finance/budgets') or []
check('food budget counts the expense', [float(q.get('actualSpending', q.get('spentAmount', -1))) for q in budgets if q.get('name') == 'Food'], [100.0])
api('GET', '/finance/transactions'); api('DELETE', f'/finance/transactions/{ident(tx)}')
a = api('GET', f'/finance/accounts/{ident(acc)}')
check('deleting an expense restores the balance', float((a or {}).get('currentBalance', -1)), 1000.0)
inv = api('POST', '/finance/accounts', {'name': 'Demat', 'institution': 'Broker', 'accountType': 'INVESTMENT', 'openingBalance': 0})
ho = api('POST', '/finance/investments', {'accountId': ident(inv), 'assetName': 'Fund', 'assetClass': 'MUTUAL_FUNDS', 'quantity': 10, 'averageBuyPrice': 100, 'currentPrice': 120})
api('GET', '/finance/investments'); api('GET', '/finance/dashboard'); api('DELETE', f'/finance/investments/{ident(ho)}')
api('DELETE', f'/finance/budgets/{ident(bud)}'); api('PUT', f'/finance/accounts/{ident(acc)}/archive')

# overview and settings
for path in ['/dashboard', '/dashboard/unified', '/insights']:
    api('GET', path)
api('PUT', '/user/preferences', {'theme': 'DARK', 'weekStart': 'MONDAY', 'currency': 'INR'})
api('POST', '/user/load-sample-data')
api('GET', '/user/export')
api('DELETE', '/user/account', label='delete account with data')

print(f'\n{passes} passed, {len(fails)} failed')
for f in fails:
    print('FAIL', f)
sys.exit(1 if fails else 0)
