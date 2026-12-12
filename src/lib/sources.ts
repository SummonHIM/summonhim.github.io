export interface SourceItem {
  name: string
  license: string
  licenseUrl: string
  note: string
  href: string
}

/** 本站使用的开源项目与公开数据来源。 */
export const sources: SourceItem[] = [
  {
    name: 'Astro',
    license: 'MIT',
    licenseUrl: 'https://github.com/withastro/astro/blob/main/LICENSE',
    note: '静态站点框架，负责构建与页面打包。',
    href: 'https://astro.build/',
  },
  {
    name: 'Astronomy Engine',
    license: 'MIT',
    licenseUrl: 'https://github.com/cosinekitty/astronomy/blob/master/LICENSE',
    note: '在浏览器中计算日月与行星的实时方位。',
    href: 'https://github.com/cosinekitty/astronomy',
  },
  {
    name: 'd3-celestial',
    license: 'BSD-3-Clause',
    licenseUrl: 'https://github.com/ofrohn/d3-celestial/blob/master/LICENSE',
    note: '恒星、星座连线与银河轮廓数据的整理来源。',
    href: 'https://github.com/ofrohn/d3-celestial',
  },
  {
    name: 'Hipparcos / XHIP 星表',
    license: '公开天文数据',
    licenseUrl: 'https://cdsarc.cds.unistra.fr/viz-bin/cat/V/137D',
    note: '恒星位置与视星等的原始目录来源。',
    href: 'https://cdsarc.cds.unistra.fr/viz-bin/cat/V/137D',
  },
  {
    name: 'IAU 星座',
    license: '公开天文数据',
    licenseUrl: 'https://www.iau.org/public/themes/constellations/',
    note: '国际天文学联合会公布的星座划分与名称。',
    href: 'https://www.iau.org/public/themes/constellations/',
  },
  {
    name: 'Stellarium sky cultures',
    license: 'GPL-2.0',
    licenseUrl:
      'https://github.com/Stellarium/stellarium/blob/master/COPYING',
    note: '星座中文名称等天空文化数据参考。',
    href: 'https://github.com/Stellarium/stellarium',
  },
  {
    name: 'Gelasio',
    license: 'SIL OFL 1.1',
    licenseUrl: 'https://github.com/SorkinType/Gelasio/blob/master/OFL.txt',
    note: '标识与品牌字使用的衬线字体。',
    href: 'https://fonts.google.com/specimen/Gelasio',
  },
]
