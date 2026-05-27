package com.civicconnect.notification.service;

import com.civicconnect.notification.dto.request.SendNotificationRequest;
import com.civicconnect.notification.dto.response.NotificationResponse;
import com.civicconnect.notification.enums.NotificationCategory;

import java.util.List;

public interface NotificationService {
    void sendNotification(SendNotificationRequest request);

    List<NotificationResponse> getNotificationsByUserId(Long userId);

    List<NotificationResponse> getUnreadNotifications(Long userId);

    long getUnreadCount(Long userId);

    NotificationResponse markAsRead(Long notificationId, Long userId);

    NotificationResponse dismissNotification(Long notificationId, Long userId);

    List<NotificationResponse> getNotificationsByCategory(Long userId, NotificationCategory category);
}
