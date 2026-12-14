import { useReport } from '../../context/ReportContext';
import DoughnutChart from '../Charts/DoughnutChart';
import StudentGroupTable from './StudentGroupTable';
import { formatReferenceDate } from '../../utils/formatters';
import './StudentMetrics.css';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    rectSortingStrategy,
} from '@dnd-kit/sortable';
import SortableGroupCard from './SortableGroupCard';

const StudentMetrics = () => {
    const {
        reportData,
        studentViewMode,
        setStudentViewMode,
        reorderStudentGroups,
        showMandatoryCourseMetric,
        setShowMandatoryCourseMetric,
        showMandatoryClassesAvgMetric,
        setShowMandatoryClassesAvgMetric,
        showCourseContextSummary,
        setShowCourseContextSummary,
        showVitalityMetric,
        setShowVitalityMetric,
        showProgressMetric,
        setShowProgressMetric,
        showGroupMandatoryCourses,
        setShowGroupMandatoryCourses,
        showGroupTotalCourses,
        setShowGroupTotalCourses,
        showGroupTotalClasses,
        setShowGroupTotalClasses,
        showGroupMandatoryClasses,
        setShowGroupMandatoryClasses,
        showGroupWeeklyPace,
        setShowGroupWeeklyPace,
        showGroupEnrollmentContext,
        setShowGroupEnrollmentContext,
        showGroupVitality,
        setShowGroupVitality,
        showGroupRecentProgress,
        setShowGroupRecentProgress,
        locale,
        t,
    } = useReport();

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 5,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    if (!reportData || !reportData.students) return null;

    const { students } = reportData;
    const { summary, groups } = students;
    const hasMandatoryClassesAvg = summary?.mandatory_classes_avg_percent !== null && summary?.mandatory_classes_avg_percent !== undefined;
    const hasCourseContext = [
        summary?.enrollment_reference_date,
        summary?.avg_weeks_enrolled,
        summary?.mandatory_classes_pace_percent_per_week,
    ].some((val) => val !== null && val !== undefined);
    const formattedEnrollmentDate = formatReferenceDate(summary?.enrollment_reference_date, locale);
    const hasGroupEnrollment = groups?.some(
        (g) => g.metrics?.enrollment_reference_date !== null && g.metrics?.enrollment_reference_date !== undefined
            || (g.metrics?.avg_weeks_enrolled !== null && g.metrics?.avg_weeks_enrolled !== undefined)
    );
    const hasGroupMandatoryClasses = groups?.some(
        (g) => g.metrics?.mandatory_classes_completion_percent !== null && g.metrics?.mandatory_classes_completion_percent !== undefined
    );
    const hasGroupWeeklyPace = groups?.some(
        (g) => g.metrics?.mandatory_classes_pace_percent_per_week !== null && g.metrics?.mandatory_classes_pace_percent_per_week !== undefined
    );
    const groupToggleItems = [
        hasGroupEnrollment && { key: 'enrollment', label: t('students.toggleGroupEnrollment'), checked: showGroupEnrollmentContext, onChange: setShowGroupEnrollmentContext },
        { key: 'totalClasses', label: t('students.toggleGroupTotalClasses'), checked: showGroupTotalClasses, onChange: setShowGroupTotalClasses },
        hasGroupMandatoryClasses && { key: 'mandatoryClasses', label: t('students.toggleGroupMandatoryClasses'), checked: showGroupMandatoryClasses, onChange: setShowGroupMandatoryClasses },
        hasGroupWeeklyPace && { key: 'weeklyPace', label: t('students.toggleGroupWeeklyPace'), checked: showGroupWeeklyPace, onChange: setShowGroupWeeklyPace },
        { key: 'vitality', label: t('students.toggleGroupVitality'), checked: showGroupVitality, onChange: setShowGroupVitality },
        { key: 'recentProgress', label: t('students.toggleGroupRecentProgress'), checked: showGroupRecentProgress, onChange: setShowGroupRecentProgress },
        { key: 'totalCourses', label: t('students.toggleGroupTotalCourses'), checked: showGroupTotalCourses, onChange: setShowGroupTotalCourses },
        { key: 'mandatoryCourses', label: t('students.toggleGroupMandatoryCourses'), checked: showGroupMandatoryCourses, onChange: setShowGroupMandatoryCourses },
    ].filter(Boolean);
    const showSummaryCharts =
        showMandatoryCourseMetric ||
        (hasMandatoryClassesAvg && showMandatoryClassesAvgMetric) ||
        showVitalityMetric ||
        showProgressMetric;

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = groups.findIndex((item) => item.route_name === active.id);
        const newIndex = groups.findIndex((item) => item.route_name === over.id);
        reorderStudentGroups(oldIndex, newIndex);
    };

    return (
        <div className="student-metrics-container">
            <h2 className="section-title">{t('students.title')}</h2>

            <div className="metrics-summary">
                <div className="summary-header">
                    <h3 className="summary-title" style={{ margin: 0 }}>{t('students.summary')}</h3>
                    <div className="summary-toggles">
                        <label className={`metric-toggle ${showMandatoryCourseMetric ? 'active' : 'inactive'}`}>
                            <span className="toggle-label">{t('students.showMandatoryRate')}</span>
                            <div className={`switch ${showMandatoryCourseMetric ? 'on' : 'off'}`}>
                                <input
                                    type="checkbox"
                                    checked={showMandatoryCourseMetric}
                                    onChange={(e) => setShowMandatoryCourseMetric(e.target.checked)}
                                />
                                <span className="slider"></span>
                            </div>
                        </label>
                        {hasMandatoryClassesAvg && (
                            <label className={`metric-toggle ${showMandatoryClassesAvgMetric ? 'active' : 'inactive'}`}>
                                <span className="toggle-label">{t('students.showMandatoryClassesAvg')}</span>
                                <div className={`switch ${showMandatoryClassesAvgMetric ? 'on' : 'off'}`}>
                                    <input
                                        type="checkbox"
                                        checked={showMandatoryClassesAvgMetric}
                                        onChange={(e) => setShowMandatoryClassesAvgMetric(e.target.checked)}
                                    />
                                    <span className="slider"></span>
                                </div>
                            </label>
                        )}
                        {hasCourseContext && (
                            <label className={`metric-toggle ${showCourseContextSummary ? 'active' : 'inactive'}`}>
                                <span className="toggle-label">{t('students.showCourseContext')}</span>
                                <div className={`switch ${showCourseContextSummary ? 'on' : 'off'}`}>
                                    <input
                                        type="checkbox"
                                        checked={showCourseContextSummary}
                                        onChange={(e) => setShowCourseContextSummary(e.target.checked)}
                                    />
                                    <span className="slider"></span>
                                </div>
                            </label>
                        )}
                        <label className={`metric-toggle ${showVitalityMetric ? 'active' : 'inactive'}`}>
                            <span className="toggle-label">{t('students.showVitalityMetric')}</span>
                            <div className={`switch ${showVitalityMetric ? 'on' : 'off'}`}>
                                <input
                                    type="checkbox"
                                    checked={showVitalityMetric}
                                    onChange={(e) => setShowVitalityMetric(e.target.checked)}
                                />
                                <span className="slider"></span>
                            </div>
                        </label>
                        <label className={`metric-toggle ${showProgressMetric ? 'active' : 'inactive'}`}>
                            <span className="toggle-label">{t('students.showProgressMetric')}</span>
                            <div className={`switch ${showProgressMetric ? 'on' : 'off'}`}>
                                <input
                                    type="checkbox"
                                    checked={showProgressMetric}
                                    onChange={(e) => setShowProgressMetric(e.target.checked)}
                                />
                                <span className="slider"></span>
                            </div>
                        </label>
                    </div>
                </div>
                {showSummaryCharts && (
                    <div className="charts-grid">
                        {showMandatoryCourseMetric && (
                            <DoughnutChart
                                title={t('students.mandatoryRateTitle')}
                                data={[summary.mandatory_courses_full_completion_percent || 0, 100 - (summary.mandatory_courses_full_completion_percent || 0)]}
                                labels={[t('students.certified'), t('students.inProgress')]}
                                colors={['#00cc7e', '#333']}
                            />
                        )}
                        {hasMandatoryClassesAvg && showMandatoryClassesAvgMetric && (
                            <DoughnutChart
                                title={t('students.mandatoryClassesAvgTitle')}
                                data={[summary.mandatory_classes_avg_percent, 100 - summary.mandatory_classes_avg_percent]}
                                labels={[t('students.completed'), t('students.pending')]}
                                colors={['#14b8a6', '#333']}
                            />
                        )}
                        {showVitalityMetric && (
                            <DoughnutChart
                                title={`${t('students.vitalityTitle')} (30 ${t('common.days', { count: 30 })})`}
                                data={[summary.digital_vitality_30d_avg, 100 - summary.digital_vitality_30d_avg]}
                                labels={[t('students.active'), t('students.inactive')]}
                                colors={['#2196F3', '#ff8d7a']}
                            />
                        )}
                        {showProgressMetric && (
                            <DoughnutChart
                                title={`${t('students.recentProgressTitle')} (15 ${t('common.days', { count: 15 })})`}
                                data={[summary.recent_progress_15d_avg, 100 - summary.recent_progress_15d_avg]}
                                labels={[t('students.withProgress'), t('students.withoutProgress')]}
                                colors={['#8383fd', '#ff8d7a']}
                            />
                        )}
                    </div>
                )}
                {hasCourseContext && showCourseContextSummary && (
                    <div className="course-context-strip">
                        <div className="course-context-header">{t('students.courseContextTitle')}</div>
                        <div className="course-context-items">
                            {formattedEnrollmentDate && (
                                <div className="course-context-item">
                                    <span className="context-icon">📅</span>
                                    <div className="context-info">
                                        <span className="context-label">{t('students.enrollmentStart')}</span>
                                        <span className="context-value">{formattedEnrollmentDate}</span>
                                    </div>
                                </div>
                            )}
                            {summary.avg_weeks_enrolled !== null && summary.avg_weeks_enrolled !== undefined && (
                                <div className="course-context-item">
                                    <span className="context-icon">⏱️</span>
                                    <div className="context-info">
                                        <span className="context-label">{t('students.avgWeeksEnrolled')}</span>
                                        <span className="context-value">{t('students.weeksCount', { count: summary.avg_weeks_enrolled })}</span>
                                    </div>
                                </div>
                            )}
                            {summary.mandatory_classes_pace_percent_per_week !== null && summary.mandatory_classes_pace_percent_per_week !== undefined && (
                                <div className="course-context-item">
                                    <span className="context-icon">🚀</span>
                                    <div className="context-info">
                                        <span className="context-label">{t('students.weeklyPace')}</span>
                                        <span className="context-value accent-teal">
                                            {t('students.pacePerWeek', { value: summary.mandatory_classes_pace_percent_per_week })}
                                        </span>
                                        <span className="context-hint">{t('students.weeklyPaceHint')}</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div className="groups-header-section">
                <div className="groups-header-row">
                    <h3 className="groups-title" style={{ margin: 0 }}>{t('students.groupsByRoute')}</h3>
                    <div className="view-toggle">
                        <button
                            className={`toggle-btn ${studentViewMode === 'cards' ? 'active' : ''}`}
                            onClick={() => setStudentViewMode('cards')}
                        >
                            {t('students.cards')}
                        </button>
                        <button
                            className={`toggle-btn ${studentViewMode === 'table' ? 'active' : ''}`}
                            onClick={() => setStudentViewMode('table')}
                        >
                            {t('students.table')}
                        </button>
                    </div>
                </div>
                <div className="group-toggles">
                    {groupToggleItems.map((item) => (
                        <label key={item.key} className={`metric-toggle ${item.checked ? 'active' : 'inactive'}`}>
                            <span className="toggle-label">{item.label}</span>
                            <div className={`switch ${item.checked ? 'on' : 'off'}`}>
                                <input
                                    type="checkbox"
                                    checked={item.checked}
                                    onChange={(e) => item.onChange(e.target.checked)}
                                />
                                <span className="slider"></span>
                            </div>
                        </label>
                    ))}
                </div>
            </div>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={groups.map((g) => g.route_name)}
                    strategy={rectSortingStrategy}
                >
                    {studentViewMode === 'cards' ? (
                        <div className="groups-container">
                            {groups.map((group) => (
                                <SortableGroupCard key={group.route_name} group={group} />
                            ))}
                        </div>
                    ) : (
                        <StudentGroupTable groups={groups} />
                    )}
                </SortableContext>
            </DndContext>
        </div>
    );
};

export default StudentMetrics;
