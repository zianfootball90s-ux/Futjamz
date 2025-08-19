document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const backgroundImage = document.getElementById('backgroundImage');
    const gameplayVideo = document.getElementById('gameplayVideo');
    const leagueName = document.getElementById('leagueName');
    const scoreText = document.getElementById('scoreText');
    const team1Name = document.getElementById('team1Name');
    const team2Name = document.getElementById('team2Name');
    const team1Logo = document.getElementById('team1Logo');
    const team2Logo = document.getElementById('team2Logo');
    const timerText = document.getElementById('timerText');
    const appContainer = document.querySelector('.app-container');
    
    // Settings Elements
    const settingsPanel = document.getElementById('settingsPanel');
    const settingsBtn = document.getElementById('settingsBtn');
    const closeSettings = document.getElementById('closeSettings');
    
    // Form Elements
    const bgImageUpload = document.getElementById('bgImageUpload');
    const gameplayUpload = document.getElementById('gameplayUpload');
    const toggleGameplay = document.getElementById('toggleGameplay');
    const team1NameInput = document.getElementById('team1NameInput');
    const team2NameInput = document.getElementById('team2NameInput');
    const leagueNameInput = document.getElementById('leagueNameInput');
    const scoreInput = document.getElementById('scoreInput');
    const timerInput = document.getElementById('timerInput');
    const team1LogoUpload = document.getElementById('team1LogoUpload');
    const team2LogoUpload = document.getElementById('team2LogoUpload');
    const updateBtn = document.getElementById('updateBtn');
    const toggleLandscape = document.getElementById('toggleLandscape');
    
    // Match Variables
    let homeScore = 8;
    let awayScore = 7;
    let minutes = 0;
    let seconds = 0;
    let timerInterval;
    let isTimerRunning = false;
    let timerState = 0;
    let isGameplayActive = false;
    let isLandscapeFullscreen = false;

    // Initialize the app
    initApp();
    
    function initApp() {
        // Set default team logos
        team1Logo.style.backgroundImage = "url('https://upload.wikimedia.org/wikipedia/commons/3/32/Flag_of_Pakistan.svg')";
        team2Logo.style.backgroundImage = "url('https://upload.wikimedia.org/wikipedia/en/7/7a/Manchester_United_FC_crest.svg')";
        
        // Set default background
        backgroundImage.style.backgroundImage = "url('https://images.unsplash.com/photo-1574629810360-7efbbe195018')";
        
        // Initialize score and timer
        updateScoreDisplay();
        updateTimerDisplay();
        
        // Set up event listeners
        setupEventListeners();
        
        // Android-specific fullscreen handling
        handleAndroidFullscreen();
        
        // Handle orientation changes
        window.addEventListener('orientationchange', handleOrientationChange);
        window.addEventListener('resize', handleOrientationChange);
    }
    
    function handleAndroidFullscreen() {
        // Hide address bar on Android
        setTimeout(function() {
            window.scrollTo(0, 1);
        }, 100);
        
        // Request fullscreen if available
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log("Fullscreen error:", err);
            });
        }
        
        // Prevent scroll bounce
        document.body.style.overflow = 'hidden';
        document.body.style.position = 'fixed';
        document.body.style.top = '0';
        document.body.style.left = '0';
        document.body.style.width = '100%';
        document.body.style.height = '100%';
    }
    
    function handleOrientationChange() {
        if (window.innerHeight < window.innerWidth) {
            // Landscape orientation
            if (isLandscapeFullscreen) {
                appContainer.classList.add('landscape-fullscreen');
            }
        } else {
            // Portrait orientation
            appContainer.classList.remove('landscape-fullscreen');
        }
    }
    
    function setupEventListeners() {
        // Settings toggle
        settingsBtn.addEventListener('click', openSettingsPanel);
        closeSettings.addEventListener('click', closeSettingsPanel);
        
        // Landscape fullscreen toggle
        toggleLandscape.addEventListener('click', function() {
            isLandscapeFullscreen = !isLandscapeFullscreen;
            if (window.innerHeight < window.innerWidth) {
                if (isLandscapeFullscreen) {
                    appContainer.classList.add('landscape-fullscreen');
                    showToast('Landscape fullscreen enabled');
                } else {
                    appContainer.classList.remove('landscape-fullscreen');
                    showToast('Landscape fullscreen disabled');
                }
            } else {
                showToast('Rotate to landscape to see fullscreen mode');
            }
        });
        
        // Score click handler
        scoreText.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const isLeftSide = clickX < rect.width / 2;
            
            if(isLeftSide) {
                homeScore++;
                highlightTeam(team1Name);
                showToast(`${team1Name.textContent} scored!`);
            } else {
                awayScore++;
                highlightTeam(team2Name);
                showToast(`${team2Name.textContent} scored!`);
            }
            
            updateScoreDisplay();
        });
        
        // Timer click handler
        timerText.addEventListener('click', function() {
            timerState = (timerState + 1) % 4;
            
            switch(timerState) {
                case 0: // Stopped
                    clearInterval(timerInterval);
                    timerText.textContent = "00:00";
                    timerText.classList.remove('half-time');
                    isTimerRunning = false;
                    minutes = 0;
                    seconds = 0;
                    showToast('Timer reset');
                    break;
                    
                case 1: // Running from 00:00
                    clearInterval(timerInterval);
                    minutes = 0;
                    seconds = 0;
                    startTimer();
                    timerText.classList.remove('half-time');
                    showToast('Timer started from 00:00');
                    break;
                    
                case 2: // Half-time
                    clearInterval(timerInterval);
                    timerText.textContent = "HALF TIME";
                    timerText.classList.add('half-time');
                    isTimerRunning = false;
                    showToast('Half time reached');
                    break;
                    
                case 3: // Continue from current time
                    startTimer();
                    timerText.classList.remove('half-time');
                    showToast('Timer continued');
                    break;
            }
        });
        
        // Background image upload
        bgImageUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    backgroundImage.style.backgroundImage = `url(${event.target.result})`;
                    showToast('Background image updated');
                };
                reader.readAsDataURL(file);
            }
        });
        
        // Gameplay video upload
        gameplayUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const videoURL = URL.createObjectURL(file);
                gameplayVideo.src = videoURL;
                showToast('Gameplay video uploaded');
            }
        });
        
        // Toggle gameplay video
        toggleGameplay.addEventListener('click', function() {
            isGameplayActive = !isGameplayActive;
            if (isGameplayActive) {
                appContainer.classList.add('gameplay-active');
                gameplayVideo.play();
                showToast('Gameplay video activated');
            } else {
                appContainer.classList.remove('gameplay-active');
                gameplayVideo.pause();
                showToast('Gameplay video deactivated');
            }
        });
        
        // Update button
        updateBtn.addEventListener('click', function() {
            // Update team names
            if (team1NameInput.value) {
                team1Name.textContent = team1NameInput.value;
                team1NameInput.value = '';
            }
            if (team2NameInput.value) {
                team2Name.textContent = team2NameInput.value;
                team2NameInput.value = '';
            }
            
            // Update league name
            if (leagueNameInput.value) {
                leagueName.textContent = leagueNameInput.value.toUpperCase();
                leagueNameInput.value = '';
            }
            
            // Update score
            if (scoreInput.value) {
                const scores = scoreInput.value.split('-').map(s => s.trim());
                if (scores.length === 2 && !isNaN(scores[0]) && !isNaN(scores[1])) {
                    homeScore = parseInt(scores[0]);
                    awayScore = parseInt(scores[1]);
                    updateScoreDisplay();
                    scoreInput.value = '';
                }
            }
            
            // Update timer
            if (timerInput.value) {
                const timeParts = timerInput.value.split(':').map(t => t.trim());
                if (timeParts.length === 2 && !isNaN(timeParts[0]) && !isNaN(timeParts[1])) {
                    minutes = parseInt(timeParts[0]);
                    seconds = parseInt(timeParts[1]);
                    updateTimerDisplay();
                    timerInput.value = '';
                }
            }
            
            // Update team logos
            if (team1LogoUpload.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    team1Logo.style.backgroundImage = `url(${e.target.result})`;
                };
                reader.readAsDataURL(team1LogoUpload.files[0]);
                team1LogoUpload.value = '';
            }
            
            if (team2LogoUpload.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    team2Logo.style.backgroundImage = `url(${e.target.result})`;
                };
                reader.readAsDataURL(team2LogoUpload.files[0]);
                team2LogoUpload.value = '';
            }
            
            showToast('All changes updated');
        });
    }
    
    function openSettingsPanel() {
        settingsPanel.classList.add('active');
    }
    
    function closeSettingsPanel() {
        settingsPanel.classList.remove('active');
    }
    
    function updateScoreDisplay() {
        scoreText.textContent = `${homeScore} - ${awayScore}`;
    }
    
    function startTimer() {
        clearInterval(timerInterval);
        isTimerRunning = true;
        timerInterval = setInterval(function() {
            seconds++;
            if (seconds >= 60) {
                seconds = 0;
                minutes++;
            }
            updateTimerDisplay();
        }, 1000);
    }
    
    function updateTimerDisplay() {
        const formattedMinutes = minutes.toString().padStart(2, '0');
        const formattedSeconds = seconds.toString().padStart(2, '0');
        timerText.textContent = `${formattedMinutes}:${formattedSeconds}`;
    }
    
    function highlightTeam(teamElement) {
        teamElement.style.color = '#ffcc00';
        teamElement.style.textShadow = '0 0 10px #ffcc00';
        setTimeout(function() {
            teamElement.style.color = '';
            teamElement.style.textShadow = '';
        }, 1000);
    }
    
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(function() {
            toast.remove();
        }, 3000);
    }
});