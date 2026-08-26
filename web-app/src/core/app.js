var PoseApp = (function() {
    function PoseApp() {
        this.humanModel = null;
        this.pose = null;
        this.camera = null;
        this.dashboard = null;
        this.api = null;
        this.videoElement = null;
        this.canvasElement = null;
        this.canvasCtx = null;
        this.showSkeleton = true;
        this.currentKeypoints = [];
        this.facingMode = 'user';
    }

    PoseApp.prototype.setLoadingText = function(text) {
        var el = document.getElementById('loadingText');
        if (el) {
            el.innerHTML = text + '<span class="loading-dots"></span>';
        }
    };

    PoseApp.prototype.hideLoading = function() {
        var loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            loadingScreen.style.transition = 'opacity 0.5s';
            setTimeout(function() {
                loadingScreen.classList.add('hidden');
            }, 500);
        }
    };

    PoseApp.prototype.showCameraError = function(error) {
        var loadingScreen = document.getElementById('loadingScreen');
        if (loadingScreen) {
            loadingScreen.innerHTML = 
                '<div style="color: #ef4444; text-align: center;">' +
                '<div style="font-size: 64px; margin-bottom: 20px;">📷</div>' +
                '<div style="font-size: 18px; font-weight: 600;">无法访问摄像头</div>' +
                '<div style="font-size: 14px; color: #9ca3af; margin-top: 12px; max-width: 300px;">' +
                '请确保已授权摄像头权限，并刷新页面重试<br><br>' +
                '<span style="color: #6b7280;">错误: ' + error.message + '</span></div></div>';
        }
    };

    PoseApp.prototype.init = function() {
        var self = this;
        
        this.videoElement = document.getElementById('video');
        this.canvasElement = document.getElementById('canvas');
        this.canvasCtx = this.canvasElement.getContext('2d');
        
        this.api = new PoseAPI(Config.API_BASE_URL);
        this.dashboard = new Dashboard();

        this.setLoadingText('正在加载 3D 引擎');
        try {
            this.humanModel = new HumanModel3D('modelCanvas');
            this.humanModel.init();
        } catch (err) {
            console.error('Three.js error:', err);
        }

        this.setLoadingText('正在加载 MediaPipe');

        if (typeof window.Pose === 'undefined') {
            this.setLoadingText('MediaPipe 加载失败，请刷新页面');
            return;
        }

        this.pose = new window.Pose({
            locateFile: function(file) {
                return 'https://cdn.jsdelivr.net/npm/@mediapipe/pose/' + file;
            }
        });

        this.pose.setOptions({
            modelComplexity: Config.MODEL_COMPLEXITY,
            smoothLandmarks: true,
            enableSegmentation: false,
            minDetectionConfidence: Config.MIN_DETECTION_CONFIDENCE,
            minTrackingConfidence: Config.MIN_TRACKING_CONFIDENCE
        });

        this.pose.onResults(function(results) { self.handleResults(results); });

        this.setLoadingText('正在启动摄像头');

        if (typeof window.Camera === 'undefined') {
            this.setLoadingText('Camera 加载失败，请刷新页面');
            return;
        }

        this.camera = new window.Camera(this.videoElement, {
            onFrame: function() {
                return self.pose.send({ image: self.videoElement });
            },
            width: Config.VIDEO_WIDTH,
            height: Config.VIDEO_HEIGHT
        });

        this.camera.start()
            .then(function() { self.hideLoading(); })
            .catch(function(err) { self.showCameraError(err); });

        window.addEventListener('resize', function() {
            if (self.humanModel) self.humanModel.resize();
        });
    };

    PoseApp.prototype.handleResults = function(results) {
        if (!results.poseLandmarks) {
            this.updateStatus(false);
            return;
        }

        this.updateStatus(true);
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;

        if (this.showSkeleton) {
            this.drawSkeleton(results.poseLandmarks);
        }

        var keypoints = this.convertLandmarks(results.poseLandmarks);
        this.currentKeypoints = keypoints;

        var angles = PoseUtils.calculateAngles(keypoints);
        var dashboardResult = this.dashboard.update(angles);

        if (this.humanModel) {
            this.humanModel.updateFromLandmarks(keypoints);
            if (dashboardResult.issues && dashboardResult.issues.length > 0) {
                this.humanModel.highlightProblemAreas(dashboardResult.issues);
            }
        }
    };

    PoseApp.prototype.convertLandmarks = function(landmarks) {
        return landmarks.map(function(l, i) {
            return {
                name: Config.LANDMARK_NAMES[i] || 'landmark_' + i,
                x: l.x, y: l.y, z: l.z || 0, visibility: l.visibility || 1
            };
        });
    };

    PoseApp.prototype.drawSkeleton = function(landmarks) {
        var ctx = this.canvasCtx;
        var w = this.canvasElement.width;
        var h = this.canvasElement.height;

        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.8)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';

        Config.POSE_CONNECTIONS.forEach(function(conn) {
            var p1 = landmarks[conn[0]];
            var p2 = landmarks[conn[1]];
            if (p1 && p2 && p1.visibility > 0.5 && p2.visibility > 0.5) {
                ctx.beginPath();
                ctx.moveTo(p1.x * w, p1.y * h);
                ctx.lineTo(p2.x * w, p2.y * h);
                ctx.stroke();
            }
        });

        landmarks.forEach(function(l) {
            if (l.visibility > 0.5) {
                ctx.beginPath();
                ctx.arc(l.x * w, l.y * h, 5, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(139, 92, 246, 0.9)';
                ctx.fill();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        });
    };

    PoseApp.prototype.updateStatus = function(detected) {
        var dot = document.getElementById('statusDot');
        var text = document.getElementById('statusText');
        
        if (detected) {
            dot.className = 'status-dot';
            text.textContent = '检测中';
        } else {
            dot.className = 'status-dot warning';
            text.textContent = '等待检测';
        }
    };

    PoseApp.prototype.toggleSkeleton = function() {
        this.showSkeleton = !this.showSkeleton;
        var btn = document.getElementById('skeletonBtn');
        btn.textContent = this.showSkeleton ? '显示骨骼' : '隐藏骨骼';
        btn.classList.toggle('active', this.showSkeleton);
    };

    PoseApp.prototype.switchCamera = function() {
        this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
        if (this.camera) {
            this.camera.stop();
            this.camera = new window.Camera(this.videoElement, {
                onFrame: function() { return this.pose.send({ image: this.videoElement }); }.bind(this),
                width: Config.VIDEO_WIDTH,
                height: Config.VIDEO_HEIGHT,
                facingMode: this.facingMode
            });
            this.camera.start();
        }
    };

    PoseApp.prototype.setModelView = function(view) {
        if (this.humanModel) this.humanModel.setView(view);
        document.querySelectorAll('.model-btn').forEach(function(btn) {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
    };

    PoseApp.prototype.resetModelView = function() {
        if (this.humanModel) this.humanModel.resetView();
    };

    PoseApp.prototype.captureAndAnalyze = function() {
        if (this.currentKeypoints.length === 0) return;
        this.startCountdown();
    };

    PoseApp.prototype.startCountdown = function() {
        var self = this;
        var countdownModal = document.getElementById('countdownModal');
        var countdownNumber = document.getElementById('countdownNumber');
        
        if (!countdownModal || !countdownNumber) return;
        
        var count = 5;
        countdownNumber.textContent = count;
        countdownModal.style.display = 'flex';
        
        var interval = setInterval(function() {
            count--;
            countdownNumber.textContent = count;
            
            if (count <= 0) {
                clearInterval(interval);
                countdownModal.style.display = 'none';
                self.performAnalysis();
            }
        }, 1000);
    };

    PoseApp.prototype.performAnalysis = function() {
        var self = this;
        this.api.analyze(this.currentKeypoints, Config.VIDEO_WIDTH, Config.VIDEO_HEIGHT)
            .then(function(result) {
                if (result.success) {
                    self.dashboard.update(result);
                    console.log('Analysis result:', result);
                }
            })
            .catch(function(err) {
                console.error('Analysis failed:', err);
            });
    };

    PoseApp.prototype.showHistory = function() {
        var modal = document.getElementById('historyModal');
        if (modal) {
            modal.style.display = 'flex';
            this.loadHistory(1);
        }
    };

    PoseApp.prototype.closeHistory = function() {
        var modal = document.getElementById('historyModal');
        if (modal) {
            modal.style.display = 'none';
        }
    };

    PoseApp.prototype.loadHistory = function(page) {
        var self = this;
        this.currentPage = page || 1;
        
        this.api.getHistory(this.currentPage, 10)
            .then(function(data) {
                self.renderHistoryList(data.items);
                self.updatePagination(data);
            })
            .catch(function(err) {
                console.error('Failed to load history:', err);
            });
    };

    PoseApp.prototype.renderHistoryList = function(items) {
        var container = document.getElementById('historyList');
        if (!container) return;
        
        var self = this;
        
        container.innerHTML = items.map(function(item) {
            var date = new Date(item.timestamp);
            var timeStr = date.toLocaleString('zh-CN');
            var scoreClass = item.score >= 8 ? 'good' : (item.score >= 5 ? 'warning' : 'danger');
            
            return '<div class="history-item" data-id="' + item.id + '" onclick="app.toggleHistoryDetail(this, \'' + item.id + '\')">' +
                '<div class="history-item-header">' +
                '<span class="history-item-time">' + timeStr + '</span>' +
                '<span class="history-item-score ' + scoreClass + '">' + item.score + ' 分</span>' +
                '</div>' +
                '<div class="history-item-details" id="detail-' + item.id + '"></div>' +
                '</div>';
        }).join('');
    };

    PoseApp.prototype.toggleHistoryDetail = function(el, id) {
        var detail = document.getElementById('detail-' + id);
        if (!detail) return;
        
        var self = this;
        var isExpanded = el.classList.contains('expanded');
        
        document.querySelectorAll('.history-item').forEach(function(item) {
            item.classList.remove('expanded');
        });
        
        if (!isExpanded) {
            el.classList.add('expanded');
            this.api.getRecord(id)
                .then(function(record) {
                    self.renderHistoryDetail(detail, record);
                })
                .catch(function(err) {
                    console.error('Failed to load record:', err);
                });
        }
    };

    PoseApp.prototype.renderHistoryDetail = function(container, record) {
        var fv = record.front_view || {};
        var sv = record.side_view || {};
        
        container.innerHTML = '<div class="history-detail-grid">' +
            '<div class="history-detail-section">' +
            '<h4>正面视图</h4>' +
            '<div class="history-detail-item"><span>肩部差</span><span>' + (fv.shoulder?.diff || 0) + '%</span></div>' +
            '<div class="history-detail-item"><span>髋部差</span><span>' + (fv.hip?.diff || 0) + '%</span></div>' +
            '<div class="history-detail-item"><span>头部偏移</span><span>' + (fv.head?.offset || 0) + '</span></div>' +
            '</div>' +
            '<div class="history-detail-section">' +
            '<h4>侧面视图</h4>' +
            '<div class="history-detail-item"><span>颈部角度</span><span>' + (sv.neck?.angle || 0) + '°</span></div>' +
            '<div class="history-detail-item"><span>脊柱角度</span><span>' + (sv.spine?.angle || 0) + '°</span></div>' +
            '<div class="history-detail-item"><span>骨盆角度</span><span>' + (sv.hip?.angle || 0) + '°</span></div>' +
            '</div>' +
            '</div>';
    };

    PoseApp.prototype.updatePagination = function(data) {
        var pageInfo = document.getElementById('pageInfo');
        var prevBtn = document.getElementById('prevPage');
        var nextBtn = document.getElementById('nextPage');
        
        if (pageInfo) {
            var totalPages = Math.ceil(data.total / data.limit);
            pageInfo.textContent = data.page + ' / ' + totalPages;
        }
        
        if (prevBtn) prevBtn.disabled = data.page <= 1;
        if (nextBtn) nextBtn.disabled = data.page >= Math.ceil(data.total / data.limit);
    };

    PoseApp.prototype.prevPage = function() {
        if (this.currentPage > 1) {
            this.loadHistory(this.currentPage - 1);
        }
    };

    PoseApp.prototype.nextPage = function() {
        this.loadHistory(this.currentPage + 1);
    };

    PoseApp.prototype.exportHistory = function(format) {
        var self = this;
        this.api.getHistory(1, 1000)
            .then(function(data) {
                if (format === 'json') {
                    self.api.exportJSON(data.items);
                } else if (format === 'csv') {
                    self.api.exportCSV(data.items);
                }
            })
            .catch(function(err) {
                console.error('Export failed:', err);
            });
    };

    return PoseApp;
})();

window.PoseApp = PoseApp;
