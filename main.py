from watchdog.observers import Observer
from Watcher.watcher import Watcher

path = '.'
watcher = Watcher()
observer = Observer()
observer.schedule(watcher, path, recursive=True)
observer.start()

while True:
	...
