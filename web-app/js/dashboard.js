var Dashboard = (function() {
    function Dashboard() {
        this.elements = {
            neckAngle: document.getElementById('neckAngle'),
            neckBar: document.getElementById('neckBar'),
            shoulderAngle: document.getElementById('shoulderAngle'),
            shoulderBar: document.getElementById('shoulderBar'),
            spineAngle: document.getElementById('spineAngle'),
            spineBar: document.getElementById('spineBar'),
            pelvicAngle: document.getElementById('pelvicAngle'),
            pelvicBar: document.getElementById('pelvicBar'),
            scoreValue: document.getElementById('scoreValue'),
            scoreRing: document.getElementById('scoreRing'),
            scoreLabel: document.getElementById('scoreLabel'),
            issuesList: document.getElementById('issuesList'),
            suggestionText: document.getElementById('suggestionText'),
            statusDot: document.getElementById('statusDot'),
            statusText: document.getElementById('statusText'),
            fpsText: document.getElementById('fpsText')
        };
        
        this.lastFrameTime = 0;
        this.frameCount = 0;
        this.fps = 0;
    }

    Dashboard.prototype.updateAngles = function(angles) {
        this.updateAngleCard('neckAngle', angles.neck_angle, 45, 'neck');
        this.updateAngleCard('shoulderAngle', angles.shoulder_level_angle, 15, 'shoulder');
        this.updateAngleCard('spineAngle', angles.spine_curvature, 180, 'spine');
        this.updateAngleCard('pelvicAngle', angles.pelvic_tilt, 20, 'pelvic');
    };

    Dashboard.prototype.updateAngleCard = function(id, value, maxVal, type) {
        var el = this.elements[id];
        var bar = this.elements[id.replace('Angle', 'Bar')];
        var status = PoseUtils.getAngleStatus(type, value);

        el.textContent = value + '\u00B0';
        el.className = 'angle-value ' + status;
        bar.className = 'angle-bar-fill ' + status;

        var percent;
        if (type === 'spine') {
            percent = Math.min(100, (value / 180) * 100);
        } else {
            percent = Math.min(100, (1 - value / maxVal) * 100);
        }
        bar.style.width = percent + '%';
    };

    Dashboard.prototype.updateScore = function(angles) {
        var score = 10;
        if (angles.neck_angle > 10) score -= Math.min(3, Math.floor((angles.neck_angle - 10) / 5) + 1);
        if (angles.shoulder_level_angle > 3) score -= Math.min(2, Math.floor((angles.shoulder_level_angle - 3) / 2) + 1);
        if (180 - angles.spine_curvature > 10) score -= Math.min(3, Math.floor((180 - angles.spine_curvature) / 10) + 1);
        if (angles.pelvic_tilt > 5) score -= Math.min(2, Math.floor((angles.pelvic_tilt - 5) / 5) + 1);
        score = Math.max(1, score);

        this.elements.scoreValue.textContent = score * 10;

        var circumference = 2 * Math.PI * 52;
        var offset = circumference - (score / 10) * circumference;
        this.elements.scoreRing.style.strokeDashoffset = offset;

        if (score >= 8) {
            this.elements.scoreRing.style.stroke = '#22c55e';
            this.elements.scoreLabel.textContent = '体态良好';
        } else if (score >= 5) {
            this.elements.scoreRing.style.stroke = '#f59e0b';
            this.elements.scoreLabel.textContent = '需要改善';
        } else {
            this.elements.scoreRing.style.stroke = '#ef4444';
            this.elements.scoreLabel.textContent = '需要关注';
        }

        return score;
    };

    Dashboard.prototype.updateIssues = function(angles) {
        var issues = [];
        
        if (angles.neck_angle > 10) {
            issues.push({
                severity: angles.neck_angle > 30 ? 'high' : angles.neck_angle > 20 ? 'medium' : 'low',
                title: '头部前倾',
                desc: '颈部角度 ' + angles.neck_angle + '\u00B0'
            });
        }
        if (angles.shoulder_level_angle > 3) {
            issues.push({
                severity: angles.shoulder_level_angle > 10 ? 'high' : angles.shoulder_level_angle > 6 ? 'medium' : 'low',
                title: '肩部不平',
                desc: '倾斜角度 ' + angles.shoulder_level_angle + '\u00B0'
            });
        }
        if (180 - angles.spine_curvature > 10) {
            issues.push({
                severity: 180 - angles.spine_curvature > 30 ? 'high' : 180 - angles.spine_curvature > 20 ? 'medium' : 'low',
                title: '脊柱弯曲',
                desc: '曲度 ' + angles.spine_curvature + '\u00B0'
            });
        }
        if (angles.pelvic_tilt > 5) {
            issues.push({
                severity: angles.pelvic_tilt > 15 ? 'high' : angles.pelvic_tilt > 10 ? 'medium' : 'low',
                title: '骨盆倾斜',
                desc: '倾斜角度 ' + angles.pelvic_tilt + '\u00B0'
            });
        }

        if (issues.length === 0) {
            this.elements.issuesList.innerHTML = '<div class="no-issues">\u2713 体态正常</div>';
        } else {
            this.elements.issuesList.innerHTML = issues.map(function(issue) {
                return '<div class="issue-item ' + issue.severity + '">' +
                    '<div class="issue-icon ' + issue.severity + '">' + 
                    (issue.severity === 'high' ? '!' : issue.severity === 'medium' ? '\u26A0' : '\u2139') + 
                    '</div>' +
                    '<div class="issue-content">' +
                    '<div class="issue-title">' + issue.title + '</div>' +
                    '<div class="issue-desc">' + issue.desc + '</div>' +
                    '</div></div>';
            }).join('');
        }

        return issues;
    };

    Dashboard.prototype.updateSuggestion = function(angles) {
        var suggestions = [];
        if (angles.neck_angle > 10) suggestions.push('收下巴，保持头部中立');
        if (angles.shoulder_level_angle > 3) suggestions.push('放松肩膀，保持水平');
        if (180 - angles.spine_curvature > 10) suggestions.push('挺直腰背，收紧核心');
        if (angles.pelvic_tilt > 5) suggestions.push('调整骨盆位置，避免前倾或后倾');

        this.elements.suggestionText.textContent = 
            suggestions.length > 0 ? suggestions.join('\uFF1B') : '继续保持良好体态\uFF01';
    };

    Dashboard.prototype.updateStatus = function(text, active) {
        this.elements.statusText.textContent = text;
        this.elements.statusDot.className = active ? 'status-dot' : 'status-dot warning';
    };

    Dashboard.prototype.updateFPS = function() {
        var now = performance.now();
        this.frameCount++;
        if (now - this.lastFrameTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.lastFrameTime = now;
            this.elements.fpsText.textContent = this.fps + ' FPS';
        }
    };

    Dashboard.prototype.update = function(angles) {
        this.updateAngles(angles);
        var score = this.updateScore(angles);
        var issues = this.updateIssues(angles);
        this.updateSuggestion(angles);
        this.updateFPS();
        return { score: score, issues: issues };
    };

    return Dashboard;
})();

window.Dashboard = Dashboard;
