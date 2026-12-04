import { describe, expect, it } from 'vitest';
import {
  dockerIcon,
  gitIcon,
  githubIcon,
  gitlabIcon,
  javascriptIcon,
  kubernetesIcon,
  linuxIcon,
  nodejsIcon,
  pythonIcon,
  reactIcon,
  rustIcon,
  typescriptIcon,
} from '../../src/theme/brand-icon-paths.ts';

describe('Tree-shakeable MDI Brand Icon Paths', () => {
  it('re-exports valid SVG path strings for docker, python, github, and common dev brands', () => {
    const paths = [
      dockerIcon,
      gitIcon,
      githubIcon,
      gitlabIcon,
      javascriptIcon,
      kubernetesIcon,
      linuxIcon,
      nodejsIcon,
      pythonIcon,
      reactIcon,
      rustIcon,
      typescriptIcon,
    ];
    expect(paths).toHaveLength(12);
    paths.forEach((svgPath) => {
      expect(typeof svgPath).toBe('string');
      expect(svgPath.startsWith('M')).toBe(true);
    });
  });
});
