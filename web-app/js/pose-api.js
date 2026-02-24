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

    PoseAPI.prototype.getHistory = function(limit, offset) {
        var params = new URLSearchParams({
            limit: limit || 10,
            offset: offset || 0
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
