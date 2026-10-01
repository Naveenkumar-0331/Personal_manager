package com.lifeos.dto;

import com.lifeos.model.Theme;
import com.lifeos.model.WeekStart;

public class UserPreferenceDto {
    private String timeZone;
    private String preferredCurrency;
    private WeekStart weekStart;
    private Theme theme;
    private Integer dailyProductivityTarget;

    public UserPreferenceDto() {}

    public UserPreferenceDto(String timeZone, String preferredCurrency, WeekStart weekStart, Theme theme, Integer dailyProductivityTarget) {
        this.timeZone = timeZone;
        this.preferredCurrency = preferredCurrency;
        this.weekStart = weekStart;
        this.theme = theme;
        this.dailyProductivityTarget = dailyProductivityTarget;
    }

    public String getTimeZone() { return timeZone; }
    public void setTimeZone(String timeZone) { this.timeZone = timeZone; }

    public String getPreferredCurrency() { return preferredCurrency; }
    public void setPreferredCurrency(String preferredCurrency) { this.preferredCurrency = preferredCurrency; }

    public WeekStart getWeekStart() { return weekStart; }
    public void setWeekStart(WeekStart weekStart) { this.weekStart = weekStart; }

    public Theme getTheme() { return theme; }
    public void setTheme(Theme theme) { this.theme = theme; }

    public Integer getDailyProductivityTarget() { return dailyProductivityTarget; }
    public void setDailyProductivityTarget(Integer dailyProductivityTarget) { this.dailyProductivityTarget = dailyProductivityTarget; }
}
