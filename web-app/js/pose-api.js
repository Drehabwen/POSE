var PoseAPI = (function() {
    function PoseAPI(baseUrl) {
        this.baseUrl = baseUrl || 'http://localhost:8088';
    }

    PoseAPI.prototype.analyze = function(keypoints, imageWidth, imageHeight) {
        var self = this;
        return fetch(this.baseUrl + '/api/v1/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                keypoints: keypoints,
                image_width: imageWidth,
                image_height: imageHeight
            })
        }).then(function(response) {
            if (!response.ok) {
                throw new Error('API request failed: ' + response.status);
            }
            return response.json();
        }).catch(function(error) {
            console.error('Analysis error:', error);
            throw error;
        });
    };

    PoseAPI.prototype.getHistory = function(page, limit) {
        var params = new URLSearchParams({
            page: page || 1,
            limit: limit || 10
        });

        return fetch(this.baseUrl + '/api/v1/history?' + params)
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('API request failed: ' + response.status);
                }
                return response.json();
            })
            .catch(function(error) {
                console.error('History error:', error);
                throw error;
            });
    };

    PoseAPI.prototype.getRecord = function(recordId) {
        return fetch(this.baseUrl + '/api/v1/history/' + recordId)
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('API request failed: ' + response.status);
                }
                return response.json();
            })
            .catch(function(error) {
                console.error('Get record error:', error);
                throw error;
            });
    };

    PoseAPI.prototype.exportJSON = function(records) {
        var dataStr = JSON.stringify(records, null, 2);
        var blob = new Blob([dataStr], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'pose-history-' + new Date().toISOString().slice(0, 10) + '.json';
        link.click();
        URL.revokeObjectURL(url);
    };

    PoseAPI.prototype.exportCSV = function(records) {
        var headers = ['ID', '时间戳', '评分', '问题数量', '颈部角度', '肩部角度', '脊柱角度', '骨盆角度'];
        var rows = records.map(function(r) {
            return [
                r.id,
                r.timestamp || '',
                r.score || 0,
                r.issues_count || 0,
                r.angles?.neck_angle || 0,
                r.angles?.shoulder_level_angle || 0,
                r.angles?.spine_curvature || 0,
                r.angles?.pelvic_tilt || 0
            ].join(',');
        });
        var csvContent = headers.join(',') + '\n' + rows.join('\n');
        var blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'pose-history-' + new Date().toISOString().slice(0, 10) + '.csv';
        link.click();
        URL.revokeObjectURL(url);
    };

    PoseAPI.prototype.healthCheck = function() {
        return fetch(this.baseUrl + '/health')
            .then(function(response) { return response.json(); })
            .catch(function(error) {
                console.error('Health check error:', error);
                throw error;
            });
    };

    return PoseAPI;
})();

window.PoseAPI = PoseAPI;
