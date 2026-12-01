# Third-party material

Perceptense includes or relies on the third-party material listed here. Each item stays under its own license, and the KFA Source-Available License does not apply to it.

## Software

| Name | Used for | License |
| --- | --- | --- |
| [Pagefind](https://github.com/Pagefind/pagefind) 1.5.2 | Full-text search of the modules (its search script and index are served with the site) | MIT |

## Fonts

| Font | License | Source |
| --- | --- | --- |
| IBM Plex Sans (latin and latin-ext, self-hosted in `public/fonts/`) | SIL Open Font License 1.1 | Copyright (c) 2017 IBM Corp. with Reserved Font Name "Plex". License text in `public/fonts/LICENSE.txt` |

IBM Plex Sans is used on the home and about pages. The module pages use the visitor's system font. A copy of Inter (Copyright 2016 The Inter Project Authors, https://github.com/rsms/inter) is kept in `scripts/brand/fonts/`, with its license text in `FONT-LICENSES.txt`, and is used only to draw the social preview image.

## Data and services

| Name | Used for | Terms |
| --- | --- | --- |
| [open.er-api.com](https://open.er-api.com/v6/latest/USD) | Live currency exchange rates in the Money and Economy module (the page falls back to built-in reference rates if the service is unavailable) | [ExchangeRate-API free access terms](https://www.exchangerate-api.com/docs/free) |
| [Google Analytics](https://www.googletagmanager.com/) (gtag.js) | Visit statistics | [Google Terms of Service](https://policies.google.com/terms) |
| [flagcdn.com](https://flagcdn.com/) | Download source of the country flag images (fetched once by `tools/fetch_assets.py`, then served from the site itself) | Terms on the service site |

## Media

**Icons, from Font Awesome Free.** 159 icons in `src/icons/` (157 solid and 2 brand icons), including the 50 module icons that are also kept in `public/assets/icons/`. They are drawn as single-color masks, and the module icons are also used as favicons. Font Awesome Free icons are licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Copyright Fonticons, Inc. ([fontawesome.com](https://fontawesome.com), [Font Awesome Free license](https://fontawesome.com/license/free)). The icons are recolored and stripped of fixed sizes for use as masks. The same credit is kept in the site's icon stylesheets (`src/styles/icons-base.css`).

**Country flags.** 197 PNG images (80 px wide) in `public/flags/`, used by the diplomacy module. They are national flags, which are generally not subject to copyright. They were downloaded from [flagcdn.com](https://flagcdn.com/), the image service of [Flagpedia](https://flagpedia.net), which is linked here as the source.

## License texts

<details>
<summary>SIL Open Font License 1.1</summary>

```
Copyright (c) 2017 IBM Corp. with Reserved Font Name "Plex"
Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)

This Font Software is licensed under the SIL Open Font License, Version 1.1.

This license is copied below, and is also available with a FAQ at: http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

</details>

<details>
<summary>MIT License</summary>

```
MIT License

Pagefind: Copyright (c) Pagefind

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>
