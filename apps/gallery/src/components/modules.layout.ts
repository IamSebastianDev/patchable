import type { AuroraLayoutProps } from '@grainular/aurora';
import { context, Docs } from '@grainular/aurora/runtime';

/** Pass Aurora's resolved link base to the sidebar when its island hydrates. */
export default (props: AuroraLayoutProps) => {
  const { slots } = props;
  const sidebar = slots?.sidebar;
  if (!sidebar) return Docs(props);

  const { base = '/' } = context();

  return Docs({
    ...props,
    slots: { ...slots, sidebar: () => sidebar({ base }) },
  });
};
