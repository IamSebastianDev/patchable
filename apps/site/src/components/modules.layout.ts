import type { AuroraLayoutProps } from '@grainular/aurora';
import { context, Docs } from '@grainular/aurora/runtime';

/** Set the filter island into the static sidebar, with Aurora's resolved link base. */
export default (props: AuroraLayoutProps) => {
  const { slots } = props;
  const { sidebar, filters } = slots ?? {};
  if (!sidebar || !filters) return Docs(props);

  const { base = '/' } = context();

  return Docs({
    ...props,
    slots: {
      ...slots,
      sidebar: () => sidebar({ base, filters: filters({ base }) }),
    },
  });
};
