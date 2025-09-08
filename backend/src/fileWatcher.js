const chokidar = require('chokidar');
const path = require('path');

class FileWatcher {
  constructor(watchDir, io) {
    this.watchDir = watchDir;
    this.io = io;
    this.watcher = null;
  }

  start() {
    console.log(`👀 Watching directory: ${this.watchDir}`);
    
    this.watcher = chokidar.watch(this.watchDir, {
      ignored: /(^|[\/\\])\../, // ignore dotfiles
      persistent: true,
      ignoreInitial: true
    });

    this.watcher
      .on('add', (filePath) => {
        const fileName = path.basename(filePath);
        console.log(`📁 File added: ${fileName}`);
        this.io.emit('file_added', { 
          name: fileName, 
          path: filePath,
          timestamp: new Date()
        });
      })
      .on('unlink', (filePath) => {
        const fileName = path.basename(filePath);
        console.log(`🗑️ File removed: ${fileName}`);
        this.io.emit('file_removed', { 
          name: fileName, 
          path: filePath,
          timestamp: new Date()
        });
      })
      .on('error', (error) => {
        console.error('👀 Watcher error:', error);
        this.io.emit('watcher_error', { error: error.message });
      });
  }

  stop() {
    if (this.watcher) {
      this.watcher.close();
      console.log('👀 File watcher stopped');
    }
  }
}

module.exports = FileWatcher;