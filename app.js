// app.js
const tg = window.Telegram.WebApp;
tg.ready();

const user = tg.initDataUnsafe?.user;
const username = user?.username || "there";
const userId = user?.id || "GUEST";
document.getElementById("usernameText").innerText = `Hello, @${username}! Start earning today.`;

// Local Storage
let coins = 0;
let tasks = [];
function loadUserData() {
    const data = JSON.parse(localStorage.getItem(`userData_${userId}`) || "{}");
    coins = data.coins || 0;
    tasks = data.tasks || [];
    document.getElementById("coinCount").innerText = coins;
    updateTaskList();
}
function saveUserData() {
    const data = { coins, tasks };
    localStorage.setItem(`userData_${userId}`, JSON.stringify(data));
}

// Task History
const taskList = document.getElementById("taskList");
function updateTaskList() {
    taskList.innerHTML = "";
    tasks.slice().reverse().forEach(task => {
        const li = document.createElement("li");
        li.innerText = task;
        taskList.appendChild(li);
    });
}

// Referral Link
const defaultBotUsername = "Swiftearn_Hub_bot";
function updateReferralLink(botUsername) {
    document.getElementById("referralLink").value = `https://t.me/${botUsername}?start=${userId}`;
}
updateReferralLink(defaultBotUsername);
function copyReferral() {
    const copyText = document.getElementById("referralLink");
    copyText.select();
    copyText.setSelectionRange(0, 99999);
    document.execCommand("copy");
    alert("Referral link copied!");
}

// Daily Login Rewards
function giveDailyLoginReward() {
    const today = new Date().toLocaleDateString();
    const lastLogin = localStorage.getItem(`lastLogin_${userId}`) || "";
    const appSettings = JSON.parse(localStorage.getItem("appSettings") || "{}");
    const dailyRewardCoins = appSettings.dailyReward || 5;

    if(lastLogin !== today){
        coins += dailyRewardCoins;
        const task = `Daily login reward: +${dailyRewardCoins} coins (${today})`;
        tasks.push(task);
        updateTaskList();
        document.getElementById("coinCount").innerText = coins;
        localStorage.setItem(`lastLogin_${userId}`, today);
        saveUserData();
        alert(`🎉 You received ${dailyRewardCoins} coins for logging in today!`);
    }
}

// Tap to Earn
const tapButton = document.getElementById("tapButton");
tapButton.addEventListener("click", () => {
    const appSettings = JSON.parse(localStorage.getItem("appSettings") || "{}");
    const tapRewardCoins = appSettings.tapReward || 1;
    coins += tapRewardCoins;
    const task = `Tapped to earn ${tapRewardCoins} coin(s) at ${new Date().toLocaleTimeString()}`;
    tasks.push(task);
    updateTaskList();
    document.getElementById("coinCount").innerText = coins;
    saveUserData();
});

// Withdraw
const withdrawButton = document.getElementById("withdrawButton");
withdrawButton.addEventListener("click", () => {
    if(coins < 10){
        alert("You need at least 10 coins to withdraw!");
        return;
    }
    const withdrawalTask = `Requested withdrawal of ${coins} coins at ${new Date().toLocaleTimeString()}`;
    tasks.push(withdrawalTask);
    updateTaskList();
    alert(`Withdrawal request submitted for ${coins} coins!`);
    coins = 0;
    document.getElementById("coinCount").innerText = coins;
    saveUserData();
});

// Channel Join Check (placeholder)
function checkMembership() {
    const isMember = true; 
    if(isMember){
        document.getElementById("access-block").style.display = "none";
        document.getElementById("main-content").style.display = "block";
    } else {
        document.getElementById("access-block").style.display = "block";
        document.getElementById("main-content").style.display = "none";
    }
}

// Admin Panel Password
const adminPassword = "@Westpablo1";
const unlockBtn = document.getElementById("unlockAdminBtn");
const adminPanel = document.getElementById("adminEditPanel");

unlockBtn.addEventListener("click", () => {
    const entered = prompt("Enter admin password:");
    if(entered === adminPassword){
        sessionStorage.setItem("adminUnlocked", "true");
        adminPanel.style.display = "block";
        unlockBtn.style.display = "none";

        const appSettings = JSON.parse(localStorage.getItem("appSettings") || "{}");
        document.getElementById("editWelcomeText").value = appSettings.welcomeText || "Welcome to Swiftearn Hub";
        document.getElementById("editDailyReward").value = appSettings.dailyReward || 5;
        document.getElementById("editTapReward").value = appSettings.tapReward || 1;
        document.getElementById("editBotUsername").value = appSettings.botUsername || defaultBotUsername;
        document.getElementById("editMonetagZone").value = appSettings.monetagZone || "10670984";
    } else {
        alert("❌ Incorrect password!");
    }
});

// Save Admin Changes
document.getElementById("saveAdminChanges").addEventListener("click", () => {
    const appSettings = {
        welcomeText: document.getElementById("editWelcomeText").value,
        dailyReward: parseInt(document.getElementById("editDailyReward").value),
        tapReward: parseInt(document.getElementById("editTapReward").value),
        botUsername: document.getElementById("editBotUsername").value,
        monetagZone: document.getElementById("editMonetagZone").value
    };

    localStorage.setItem("appSettings", JSON.stringify(appSettings));
    document.getElementById("welcome").innerText = appSettings.welcomeText;
    updateReferralLink(appSettings.botUsername);
    document.getElementById("monetag-offers").innerHTML = `<script src='//libtl.com/sdk.js' data-zone='${appSettings.monetagZone}' data-sdk='show_${appSettings.monetagZone}'></script>`;
    alert("Changes saved successfully!");
});

// ===== Logo Upload =====
const logoImg = document.getElementById("botLogo");
const uploadLogo = document.getElementById("uploadLogo");

uploadLogo.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        const base64 = event.target.result;
        logoImg.src = base64;
        localStorage.setItem("appLogo", base64);
        alert("✅ Logo updated successfully!");
    }
    reader.readAsDataURL(file);
});

// Load saved logo
const savedLogo = localStorage.getItem("appLogo");
if(savedLogo){
    logoImg.src = savedLogo;
}

// Initialize
loadUserData();
checkMembership();
giveDailyLoginReward();