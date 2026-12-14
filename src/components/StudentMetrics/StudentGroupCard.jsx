import { useReport } from '../../context/ReportContext';
import SemaphoreSelector from '../SemaphoreSelector/SemaphoreSelector';
import { GROUP_FEEDBACK_OPTIONS, normalizeFeedbackKey } from '../../utils/constants';
import { formatReferenceDate, parseClassesRatio, parseCoursesProgress } from '../../utils/formatters';
import './StudentMetrics.css';

const StudentGroupCard = ({ group }) => {
    const {
        semaphores,
        groupFeedback,
        updateGroupFeedback,
        showGroupMandatoryCourses,
        showGroupTotalCourses,
        showGroupTotalClasses,
        showGroupMandatoryClasses,
        showGroupWeeklyPace,
        showGroupEnrollmentContext,
        showGroupVitality,
        showGroupRecentProgress,
        vitalityTimeWindow,
        setVitalityTimeWindow,
        progressTimeWindow,
        setProgressTimeWindow,
        locale,
        t,
    } = useReport();

    const currentSemaphore = semaphores[group.route_name] || 'gray';
    const currentFeedback = (groupFeedback[group.route_name] || []).map(normalizeFeedbackKey);
    const isAlert = currentSemaphore === 'yellow' || currentSemaphore === 'red';

    const toggleFeedback = (option) => {
        const newFeedback = currentFeedback.includes(option)
            ? currentFeedback.filter(f => f !== option)
            : [...currentFeedback, option];
        updateGroupFeedback(group.route_name, newFeedback);
    };

    const parsedTotalCourses = parseCoursesProgress(group.metrics.courses_completion_percent, t);
    const parsedMandatoryCourses = group.metrics.mandatory_courses_completion_percent !== null
        ? parseCoursesProgress(group.metrics.mandatory_courses_completion_percent, t)
        : null;

    const vitalityValue = group.metrics[`digital_vitality_${vitalityTimeWindow}_percent`];
    const progressValue = group.metrics[`recent_progress_${progressTimeWindow}_percent`];
    const parsedMandatoryClasses = parseClassesRatio(group.metrics.mandatory_classes_completion_percent);
    const parsedTotalClasses = parseClassesRatio(group.metrics.classes_completion_percent);
    const formattedEnrollmentDate = formatReferenceDate(group.metrics.enrollment_reference_date, locale);
    const avgWeeks = group.metrics.avg_weeks_enrolled;
    const hasEnrollmentMeta = showGroupEnrollmentContext && (formattedEnrollmentDate || (avgWeeks !== null && avgWeeks !== undefined));
    const weeklyPace = group.metrics.mandatory_classes_pace_percent_per_week;
    const hasWeeklyPace = showGroupWeeklyPace && weeklyPace !== null && weeklyPace !== undefined;
    const showQuickMetrics = showGroupVitality || showGroupRecentProgress || hasWeeklyPace;
    const showMandatoryClassesBar = showGroupMandatoryClasses && parsedMandatoryClasses !== null;
    const showTotalClassesBar = showGroupTotalClasses && parsedTotalClasses !== null;
    const showClassesSection = showMandatoryClassesBar || showTotalClassesBar;
    const showCoursesSection = group.metrics.mandatory_courses_completion_percent !== null && (showGroupMandatoryCourses || showGroupTotalCourses);
    const showProgressBarsSection = showClassesSection || showCoursesSection;

    const studentsLabel = group.students_count === 1
        ? t('students.studentCount', { count: group.students_count })
        : t('students.studentsCount', { count: group.students_count });

    return (
        <div className={`student-group-card semaphore-${currentSemaphore}`}>
            <div className="group-header">
                <div className="group-info">
                    <h3 className="group-name">{group.route_name}</h3>
                    <p className="group-student-count">{studentsLabel}</p>
                    {hasEnrollmentMeta && (
                        <p className="group-enrollment-meta">
                            📅 {[
                                formattedEnrollmentDate ? t('students.enrollmentInline', { date: formattedEnrollmentDate }) : null,
                                avgWeeks !== null && avgWeeks !== undefined ? t('students.weeksShort', { count: avgWeeks }) : null,
                            ].filter(Boolean).join(' · ')}
                        </p>
                    )}
                </div>
                <SemaphoreSelector
                    routeName={group.route_name}
                    currentColor={currentSemaphore}
                />
            </div>

            {showQuickMetrics && (
                <div className="group-metrics">
                    {hasWeeklyPace && (
                        <div className="metric-item">
                            <div className="metric-label">{t('students.weeklyPaceShort')}</div>
                            <div className="metric-value" style={{ color: '#14b8a6' }}>
                                {t('students.pacePerWeek', { value: weeklyPace })}
                            </div>
                        </div>
                    )}
                    {showGroupVitality && (
                        <div className="metric-item">
                            <div className="metric-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                {t('students.vitalityTitle')} ({vitalityTimeWindow === '30d' ? '30' : '15'} {t('common.days')})
                                <span
                                    style={{ cursor: 'pointer', fontSize: '12px' }}
                                    onClick={() => setVitalityTimeWindow(prev => prev === '30d' ? '15d' : '30d')}
                                    title={t('students.changeDays', { days: vitalityTimeWindow === '30d' ? '15' : '30' })}
                                >
                                    📅
                                </span>
                            </div>
                            <div className="metric-value">
                                {vitalityValue === 100 ? '100' : vitalityValue?.toFixed(1)}%
                            </div>
                        </div>
                    )}
                    {showGroupRecentProgress && (
                        <div className="metric-item">
                            <div className="metric-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                {t('students.recentProgressTitle')} ({progressTimeWindow === '15d' ? '15' : '30'} {t('common.days')})
                                <span
                                    style={{ cursor: 'pointer', fontSize: '12px' }}
                                    onClick={() => setProgressTimeWindow(prev => prev === '15d' ? '30d' : '15d')}
                                    title={t('students.changeDays', { days: progressTimeWindow === '15d' ? '30' : '15' })}
                                >
                                    📅
                                </span>
                            </div>
                            <div className="metric-value">
                                {progressValue === 100 ? '100' : progressValue?.toFixed(1)}%
                            </div>
                        </div>
                    )}
                </div>
            )}

            {showProgressBarsSection && (
                <div className="course-progress-section">
                    {showClassesSection && (
                        <div style={{ marginBottom: showCoursesSection ? '14px' : '0' }}>
                            <div className="metric-label" style={{ marginBottom: '8px', borderBottom: '1px solid #333', paddingBottom: '4px' }}>
                                {t('students.classProgress')}
                            </div>
                            <div className="dual-progress-container">
                                {showMandatoryClassesBar && (
                                    <div className="progress-track">
                                        <span className="track-label" style={{ width: '90px' }}>{t('students.mandatoryClassesShort')}</span>
                                        <div className="progress-bar-container">
                                            <div
                                                className="progress-bar-fill teal-fill"
                                                style={{ width: `${parsedMandatoryClasses.percent}%` }}
                                            ></div>
                                        </div>
                                        <span className="track-value">
                                            {t('courses.mandatoryClassesRatio', {
                                                current: parsedMandatoryClasses.current,
                                                total: parsedMandatoryClasses.total,
                                                percent: parsedMandatoryClasses.percentFormatted,
                                            })}
                                        </span>
                                    </div>
                                )}
                                {showTotalClassesBar && (
                                    <div className="progress-track">
                                        <span className="track-label" style={{ width: '90px' }}>{t('students.totalClassesShort')}</span>
                                        <div className="progress-bar-container">
                                            <div
                                                className="progress-bar-fill sky-fill"
                                                style={{ width: `${parsedTotalClasses.percent}%` }}
                                            ></div>
                                        </div>
                                        <span className="track-value">
                                            {t('courses.mandatoryClassesRatio', {
                                                current: parsedTotalClasses.current,
                                                total: parsedTotalClasses.total,
                                                percent: parsedTotalClasses.percentFormatted,
                                            })}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {showCoursesSection && (
                        <div>
                            <div className="metric-label" style={{ marginBottom: '8px', borderBottom: '1px solid #333', paddingBottom: '4px' }}>
                                {t('students.courseProgress')}
                            </div>
                            <div className="dual-progress-container">
                                {showGroupMandatoryCourses && parsedMandatoryCourses && (
                                    <div className="progress-track">
                                        <span className="track-label" style={{ width: '90px' }}>{t('students.mandatory')}</span>
                                        <div className="progress-bar-container">
                                            <div
                                                className="progress-bar-fill green-fill"
                                                style={{ width: `${parsedMandatoryCourses.percent}%` }}
                                            ></div>
                                        </div>
                                        <span className="track-value">{parsedMandatoryCourses.label}</span>
                                    </div>
                                )}

                                {showGroupTotalCourses && (
                                    <div className="progress-track">
                                        <span className="track-label" style={{ width: '90px' }}>{t('students.totalCourses')}</span>
                                        <div className="progress-bar-container">
                                            <div
                                                className="progress-bar-fill blue-fill"
                                                style={{ width: `${parsedTotalCourses.percent}%` }}
                                            ></div>
                                        </div>
                                        <span className="track-value">{parsedTotalCourses.label}</span>
                                    </div>
                                )}
                            </div>
                            <div style={{ marginTop: '8px', fontSize: '0.65rem', color: '#999', textAlign: 'left' }}>
                                {t('students.totalCoursesNote')}
                            </div>
                        </div>
                    )}

                    {hasWeeklyPace && (
                        <div style={{ marginTop: '6px', fontSize: '0.65rem', color: '#8b949e', textAlign: 'left' }}>
                            {t('students.weeklyPaceNote')}
                        </div>
                    )}
                </div>
            )}

            {isAlert && (
                <div className="group-feedback-selector">
                    <label className="feedback-label">{t('students.feedback')}</label>
                    <div className="feedback-pills">
                        {GROUP_FEEDBACK_OPTIONS.map((option) => (
                            <button
                                key={option}
                                className={`feedback-pill ${currentFeedback.includes(option) ? 'selected' : ''}`}
                                onClick={() => toggleFeedback(option)}
                            >
                                {t(`feedback.${option}`)}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentGroupCard;

