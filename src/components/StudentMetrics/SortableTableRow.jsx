import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import SemaphoreSelector from '../SemaphoreSelector/SemaphoreSelector';
import { GROUP_FEEDBACK_OPTIONS, normalizeFeedbackKey } from '../../utils/constants';
import { formatReferenceDate, parseClassesRatio, parseCoursesProgress } from '../../utils/formatters';
import { useReport } from '../../context/ReportContext';

const SortableTableRow = ({ group, toggleFeedback, renderStylizedMetric, showGroupMandatoryCourses, showClassesCol, showCoursesCol, vitalityTimeWindow, progressTimeWindow }) => {
    const {
        semaphores,
        groupFeedback,
        showGroupTotalCourses,
        showGroupTotalClasses,
        showGroupMandatoryClasses,
        showGroupWeeklyPace,
        showGroupEnrollmentContext,
        showGroupVitality,
        showGroupRecentProgress,
        locale,
        t,
    } = useReport();
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: group.route_name });

    const currentSemaphore = semaphores[group.route_name] || 'gray';
    const currentFeedback = (groupFeedback[group.route_name] || []).map(normalizeFeedbackKey);
    const isAlert = currentSemaphore === 'yellow' || currentSemaphore === 'red';

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.8 : 1,
        position: 'relative',
        zIndex: isDragging ? 1 : 0,
        backgroundColor: isDragging ? '#2a2a2a' : undefined,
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
    const showMandatoryClassesBar = showGroupMandatoryClasses && parsedMandatoryClasses !== null;
    const showTotalClassesBar = showGroupTotalClasses && parsedTotalClasses !== null;
    const studentsLabel = group.students_count === 1
        ? t('students.studentCount', { count: group.students_count })
        : t('students.studentsCount', { count: group.students_count });

    return (
        <tr ref={setNodeRef} style={style} className={`table-row semaphore-${currentSemaphore}`}>
            <td className="td-drag-handle" style={{ width: '40px', textAlign: 'center', verticalAlign: 'middle', padding: '0 10px' }}>
                <div
                    {...attributes}
                    {...listeners}
                    style={{
                        cursor: isDragging ? 'grabbing' : 'grab',
                        color: '#666',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '8px',
                        borderRadius: '4px'
                    }}
                    title={t('students.dragToSort')}
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="8" y1="6" x2="21" y2="6"></line>
                        <line x1="8" y1="12" x2="21" y2="12"></line>
                        <line x1="8" y1="18" x2="21" y2="18"></line>
                        <line x1="3" y1="6" x2="3.01" y2="6"></line>
                        <line x1="3" y1="12" x2="3.01" y2="12"></line>
                        <line x1="3" y1="18" x2="3.01" y2="18"></line>
                    </svg>
                </div>
            </td>
            <td className="td-group">
                <div className="group-name-cell">
                    <div className="name-main">{group.route_name}</div>
                    <div className="name-sub">{studentsLabel}</div>
                    {hasEnrollmentMeta && (
                        <div className="table-enrollment-meta">
                            📅 {[
                                formattedEnrollmentDate ? t('students.enrollmentInline', { date: formattedEnrollmentDate }) : null,
                                avgWeeks !== null && avgWeeks !== undefined ? t('students.weeksShort', { count: avgWeeks }) : null,
                            ].filter(Boolean).join(' · ')}
                        </div>
                    )}
                    {isAlert && (
                        <div className="table-feedback-pills">
                            {GROUP_FEEDBACK_OPTIONS.map((option) => (
                                <button
                                    key={option}
                                    className={`table-feedback-pill ${currentFeedback.includes(option) ? 'selected' : ''}`}
                                    onClick={() => toggleFeedback(group.route_name, option)}
                                >
                                    {t(`feedback.${option}`)}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </td>
            <td className="td-semaphore">
                <SemaphoreSelector
                    routeName={group.route_name}
                    currentColor={currentSemaphore}
                    compact={true}
                />
            </td>
            {showClassesCol && (
                <td className="td-metric" style={{ minWidth: '175px' }}>
                    <div className="table-dual-progress">
                        {showMandatoryClassesBar && (
                            <div className="table-progress-track">
                                <div className="table-track-header">
                                    <span className="table-track-label">{t('students.mandatoryClassesShort')}</span>
                                    <span className="table-track-value">
                                        {t('courses.mandatoryClassesRatio', {
                                            current: parsedMandatoryClasses.current,
                                            total: parsedMandatoryClasses.total,
                                            percent: parsedMandatoryClasses.percentFormatted,
                                        })}
                                    </span>
                                </div>
                                <div className="table-progress-bar-container">
                                    <div
                                        className="table-progress-bar-fill teal-fill"
                                        style={{ width: `${parsedMandatoryClasses.percent}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}
                        {showTotalClassesBar && (
                            <div className="table-progress-track">
                                <div className="table-track-header">
                                    <span className="table-track-label">{t('students.totalClassesShort')}</span>
                                    <span className="table-track-value">
                                        {t('courses.mandatoryClassesRatio', {
                                            current: parsedTotalClasses.current,
                                            total: parsedTotalClasses.total,
                                            percent: parsedTotalClasses.percentFormatted,
                                        })}
                                    </span>
                                </div>
                                <div className="table-progress-bar-container">
                                    <div
                                        className="table-progress-bar-fill sky-fill"
                                        style={{ width: `${parsedTotalClasses.percent}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}
                        {hasWeeklyPace && (
                            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2px' }}>
                                <span className="table-pace-badge">
                                    🚀 {t('students.pacePerWeek', { value: weeklyPace })}
                                </span>
                            </div>
                        )}
                    </div>
                </td>
            )}
            {showCoursesCol && (
                <td className="td-metric" style={{ minWidth: '180px' }}>
                    {group.metrics.mandatory_courses_completion_percent !== null && (
                        <div className="table-dual-progress">
                            {showGroupMandatoryCourses && parsedMandatoryCourses && (
                                <div className="table-progress-track">
                                    <div className="table-track-header">
                                        <span className="table-track-label">{t('students.mandatory')}</span>
                                        <span className="table-track-value">{parsedMandatoryCourses.label}</span>
                                    </div>
                                    <div className="table-progress-bar-container">
                                        <div
                                            className="table-progress-bar-fill green-fill"
                                            style={{ width: `${parsedMandatoryCourses.percent}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}

                            {showGroupTotalCourses && (
                                <div className="table-progress-track">
                                    <div className="table-track-header">
                                        <span className="table-track-label">{t('students.totalCourses')}</span>
                                        <span className="table-track-value" style={{ fontSize: '0.75rem' }}>{parsedTotalCourses.label}</span>
                                    </div>
                                    <div className="table-progress-bar-container">
                                        <div
                                            className="table-progress-bar-fill blue-fill"
                                            style={{ width: `${parsedTotalCourses.percent}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}
                            <div style={{ marginTop: '4px', fontSize: '0.65rem', color: '#999', textAlign: 'left' }}>
                                {t('students.totalCoursesNote')}
                            </div>
                        </div>
                    )}
                </td>
            )}
            {showGroupVitality && (
                <td className="td-metric">
                    <span className="table-simple-metric">
                        {vitalityValue === 100 ? '100' : vitalityValue?.toFixed(1)}%
                    </span>
                </td>
            )}
            {showGroupRecentProgress && (
                <td className="td-metric">
                    <span className="table-simple-metric">
                        {progressValue === 100 ? '100' : progressValue?.toFixed(1)}%
                    </span>
                </td>
            )}
        </tr>
    );
};

export default SortableTableRow;

