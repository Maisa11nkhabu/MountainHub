
const axios = require("axios");
const Notification = require("../models/Notifications");

exports.sendPushNotification = async (expoPushToken, userId, message) => {
  if (!expoPushToken) return;

  try {
    // Save in DB
    await Notification.create({
      user: userId,
      title: "MountainHub",
      body: message,
    });

    // Send Expo push notification
    await axios.post("https://exp.host/--/api/v2/push/send", {
      to: expoPushToken,
      sound: "default",
      title: "MountainHub",
      body: message,
      data: { extra: "order update" },
    });
  } catch (err) {
    console.error("Push notification error:", err.message);
  }
};

