import {Component, type ReactNode} from 'react';

/** Recover from render failures without clearing saved preferences or auth. */
export class AppErrorBoundary extends Component<{children: ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="workspace pwa-recovery" role="alert" dir="rtl">
      <h1>تعذر عرض أُنس</h1>
      <p>يمكنك إعادة تحميل التطبيق. قد تفقد الجولة المحلية غير المحفوظة، لكن إعداداتك وحسابك لن تُحذف.</p>
      <button className="primary" onClick={() => location.reload()}>إعادة تحميل التطبيق</button>
    </main>;
  }
}
