/* CS4550 Computer Graphics Study Hub: Chapter 5 lecture, Viewing (Weeks 8-9, final exam material).
   Diagrams use only the palette classes from css/hub.css so both themes work. */
(function () {
  const SVG = {
    projectors: "<svg class=\"diagram\" viewBox=\"0 0 960 420\" role=\"img\" aria-label=\"Perspective projectors converge at the center of projection; parallel projectors share one direction of projection\"><line class=\"sv-line\" x1=\"270\" y1=\"60\" x2=\"270\" y2=\"360\"/><text class=\"sv-small\" x=\"270\" y=\"395\" text-anchor=\"middle\">projection plane</text><line class=\"sv-muted\" x1=\"70\" y1=\"220\" x2=\"400\" y2=\"120\"/><line class=\"sv-muted\" x1=\"70\" y1=\"220\" x2=\"400\" y2=\"310\"/><line class=\"sv-acc2\" x1=\"400\" y1=\"310\" x2=\"400\" y2=\"136\"/><polygon class=\"sv-acc2f\" points=\"400,120 407.2,136 392.8,136\"/><line class=\"sv-acc\" x1=\"270\" y1=\"159.4\" x2=\"270\" y2=\"274.5\"/><circle class=\"sv-dot\" cx=\"70\" cy=\"220\" r=\"8\"/><text class=\"sv-label\" x=\"70\" y=\"260\" text-anchor=\"middle\">COP</text><text class=\"sv-small\" x=\"400\" y=\"100\" text-anchor=\"middle\">object</text><text class=\"sv-small\" x=\"292\" y=\"225\" text-anchor=\"start\">image</text><text class=\"sv-label\" x=\"235\" y=\"34\" text-anchor=\"middle\">Perspective</text><text class=\"sv-small\" x=\"235\" y=\"62\" text-anchor=\"middle\">projectors meet at the COP</text><line class=\"sv-line\" x1=\"680\" y1=\"60\" x2=\"680\" y2=\"360\"/><text class=\"sv-small\" x=\"680\" y=\"395\" text-anchor=\"middle\">projection plane</text><line class=\"sv-muted\" x1=\"680\" y1=\"140\" x2=\"820\" y2=\"140\"/><line class=\"sv-muted\" x1=\"680\" y1=\"300\" x2=\"820\" y2=\"300\"/><line class=\"sv-grid\" x1=\"680\" y1=\"180\" x2=\"820\" y2=\"180\"/><line class=\"sv-grid\" x1=\"680\" y1=\"220\" x2=\"820\" y2=\"220\"/><line class=\"sv-grid\" x1=\"680\" y1=\"260\" x2=\"820\" y2=\"260\"/><line class=\"sv-acc2\" x1=\"820\" y1=\"300\" x2=\"820\" y2=\"156\"/><polygon class=\"sv-acc2f\" points=\"820,140 827.2,156 812.8,156\"/><line class=\"sv-acc\" x1=\"680\" y1=\"140\" x2=\"680\" y2=\"300\"/><line class=\"sv-thin\" x1=\"900\" y1=\"350\" x2=\"854\" y2=\"350\"/><polygon class=\"sv-dot\" points=\"840,350 854,343.7 854,356.3\"/><text class=\"sv-small\" x=\"905\" y=\"358\" text-anchor=\"start\">DOP</text><text class=\"sv-small\" x=\"820\" y=\"120\" text-anchor=\"middle\">object</text><text class=\"sv-label\" x=\"740\" y=\"34\" text-anchor=\"middle\">Parallel</text><text class=\"sv-small\" x=\"740\" y=\"62\" text-anchor=\"middle\">projectors share one direction</text></svg>",
    taxonomy: "<svg class=\"diagram\" viewBox=\"0 0 960 440\" role=\"img\" aria-label=\"Classification of planar geometric projections into parallel and perspective families\"><line class=\"sv-thin\" x1=\"480\" y1=\"64\" x2=\"250\" y2=\"106\"/><line class=\"sv-thin\" x1=\"480\" y1=\"64\" x2=\"740\" y2=\"106\"/><line class=\"sv-thin\" x1=\"250\" y1=\"154\" x2=\"130\" y2=\"196\"/><line class=\"sv-thin\" x1=\"250\" y1=\"154\" x2=\"370\" y2=\"196\"/><line class=\"sv-thin\" x1=\"130\" y1=\"244\" x2=\"70\" y2=\"286\"/><line class=\"sv-thin\" x1=\"130\" y1=\"244\" x2=\"220\" y2=\"286\"/><line class=\"sv-thin\" x1=\"220\" y1=\"334\" x2=\"110\" y2=\"376\"/><line class=\"sv-thin\" x1=\"220\" y1=\"334\" x2=\"230\" y2=\"376\"/><line class=\"sv-thin\" x1=\"220\" y1=\"334\" x2=\"350\" y2=\"376\"/><line class=\"sv-thin\" x1=\"740\" y1=\"154\" x2=\"620\" y2=\"196\"/><line class=\"sv-thin\" x1=\"740\" y1=\"154\" x2=\"740\" y2=\"196\"/><line class=\"sv-thin\" x1=\"740\" y1=\"154\" x2=\"860\" y2=\"196\"/><rect class=\"sv-soft\" x=\"290\" y=\"16\" width=\"380\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"480\" y=\"48\" text-anchor=\"middle\">Planar geometric projections</text><rect class=\"sv-soft\" x=\"170\" y=\"106\" width=\"160\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"250\" y=\"138\" text-anchor=\"middle\">Parallel</text><rect class=\"sv-soft2\" x=\"650\" y=\"106\" width=\"180\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"740\" y=\"138\" text-anchor=\"middle\">Perspective</text><rect class=\"sv-soft\" x=\"35\" y=\"196\" width=\"190\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"130\" y=\"228\" text-anchor=\"middle\">Orthographic</text><rect class=\"sv-soft\" x=\"305\" y=\"196\" width=\"130\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"370\" y=\"228\" text-anchor=\"middle\">Oblique</text><rect class=\"sv-soft\" x=\"10\" y=\"286\" width=\"120\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"70\" y=\"318\" text-anchor=\"middle\">Multiview</text><rect class=\"sv-soft\" x=\"140\" y=\"286\" width=\"160\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"220\" y=\"318\" text-anchor=\"middle\">Axonometric</text><rect class=\"sv-soft\" x=\"55\" y=\"376\" width=\"110\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"110\" y=\"408\" text-anchor=\"middle\">Isometric</text><rect class=\"sv-soft\" x=\"175\" y=\"376\" width=\"110\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"230\" y=\"408\" text-anchor=\"middle\">Dimetric</text><rect class=\"sv-soft\" x=\"295\" y=\"376\" width=\"110\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"350\" y=\"408\" text-anchor=\"middle\">Trimetric</text><rect class=\"sv-soft2\" x=\"565\" y=\"196\" width=\"110\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"620\" y=\"228\" text-anchor=\"middle\">1-point</text><rect class=\"sv-soft2\" x=\"685\" y=\"196\" width=\"110\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"740\" y=\"228\" text-anchor=\"middle\">2-point</text><rect class=\"sv-soft2\" x=\"805\" y=\"196\" width=\"110\" height=\"48\" rx=\"10\"/><text class=\"sv-small\" x=\"860\" y=\"228\" text-anchor=\"middle\">3-point</text><text class=\"sv-small\" x=\"740\" y=\"300\" text-anchor=\"middle\">number of vanishing points =</text><text class=\"sv-small\" x=\"740\" y=\"330\" text-anchor=\"middle\">number of principal axes that</text><text class=\"sv-small\" x=\"740\" y=\"360\" text-anchor=\"middle\">cut the projection plane</text></svg>",
    axonometric: "<svg class=\"diagram\" viewBox=\"0 0 960 420\" role=\"img\" aria-label=\"Isometric, dimetric and trimetric views of a cube: the three edges at the near corner make three equal, two equal, or no equal angles\"><polygon class=\"sv-soft\" points=\"160,215 75.1,166 160,117 244.9,166\"/><polygon class=\"sv-soft2\" points=\"160,215 160,313 244.9,264 244.9,166\"/><polygon class=\"sv-soft\" points=\"160,215 75.1,166 75.1,264 160,313\"/><line class=\"sv-z\" x1=\"160\" y1=\"215\" x2=\"75.1\" y2=\"166\"/><line class=\"sv-y\" x1=\"160\" y1=\"215\" x2=\"160\" y2=\"313\"/><line class=\"sv-x\" x1=\"160\" y1=\"215\" x2=\"244.9\" y2=\"166\"/><circle class=\"sv-dot\" cx=\"160\" cy=\"215\" r=\"6\"/><text class=\"sv-label\" x=\"160\" y=\"50\" text-anchor=\"middle\">Isometric</text><text class=\"sv-small\" x=\"160\" y=\"395\" text-anchor=\"middle\">120° = 120° = 120°</text><polygon class=\"sv-soft\" points=\"480,189.8 395.1,159.1 480,128.3 564.9,159.1\"/><polygon class=\"sv-soft2\" points=\"480,189.8 480,301.7 564.9,270.9 564.9,159.1\"/><polygon class=\"sv-soft\" points=\"480,189.8 395.1,159.1 395.1,270.9 480,301.7\"/><line class=\"sv-z\" x1=\"480\" y1=\"189.8\" x2=\"395.1\" y2=\"159.1\"/><line class=\"sv-y\" x1=\"480\" y1=\"189.8\" x2=\"480\" y2=\"301.7\"/><line class=\"sv-x\" x1=\"480\" y1=\"189.8\" x2=\"564.9\" y2=\"159.1\"/><circle class=\"sv-dot\" cx=\"480\" cy=\"189.8\" r=\"6\"/><text class=\"sv-label\" x=\"480\" y=\"50\" text-anchor=\"middle\">Dimetric</text><text class=\"sv-small\" x=\"480\" y=\"395\" text-anchor=\"middle\">110° = 110° ≠ 140°</text><polygon class=\"sv-soft\" points=\"776.3,206.5 718.5,151.5 823.7,121.2 881.5,176.2\"/><polygon class=\"sv-soft2\" points=\"776.3,206.5 776.3,308.8 881.5,278.5 881.5,176.2\"/><polygon class=\"sv-soft\" points=\"776.3,206.5 718.5,151.5 718.5,253.8 776.3,308.8\"/><line class=\"sv-z\" x1=\"776.3\" y1=\"206.5\" x2=\"718.5\" y2=\"151.5\"/><line class=\"sv-y\" x1=\"776.3\" y1=\"206.5\" x2=\"776.3\" y2=\"308.8\"/><line class=\"sv-x\" x1=\"776.3\" y1=\"206.5\" x2=\"881.5\" y2=\"176.2\"/><circle class=\"sv-dot\" cx=\"776.3\" cy=\"206.5\" r=\"6\"/><text class=\"sv-label\" x=\"800\" y=\"50\" text-anchor=\"middle\">Trimetric</text><text class=\"sv-small\" x=\"800\" y=\"395\" text-anchor=\"middle\">134° ≠ 106° ≠ 120°</text></svg>",
    vanishing: "<svg class=\"diagram\" viewBox=\"0 0 960 420\" role=\"img\" aria-label=\"One-point and two-point perspective views of a box with their vanishing points on the horizon\"><line class=\"sv-grid\" x1=\"10\" y1=\"150\" x2=\"430\" y2=\"150\"/><text class=\"sv-small\" x=\"15\" y=\"180\" text-anchor=\"start\">horizon</text><line class=\"sv-muted\" x1=\"261.7\" y1=\"208.3\" x2=\"220\" y2=\"150\"/><line class=\"sv-muted\" x1=\"395\" y1=\"208.3\" x2=\"220\" y2=\"150\"/><line class=\"sv-muted\" x1=\"261.7\" y1=\"316.7\" x2=\"220\" y2=\"150\"/><circle class=\"sv-accf\" cx=\"220\" cy=\"150\" r=\"7\"/><text class=\"sv-small\" x=\"220\" y=\"134\" text-anchor=\"middle\">VP</text><line class=\"sv-line\" x1=\"261.7\" y1=\"316.7\" x2=\"395\" y2=\"316.7\"/><line class=\"sv-line\" x1=\"395\" y1=\"316.7\" x2=\"395\" y2=\"208.3\"/><line class=\"sv-line\" x1=\"395\" y1=\"208.3\" x2=\"261.7\" y2=\"208.3\"/><line class=\"sv-line\" x1=\"261.7\" y1=\"208.3\" x2=\"261.7\" y2=\"316.7\"/><line class=\"sv-line\" x1=\"261.7\" y1=\"208.3\" x2=\"240.8\" y2=\"179.2\"/><line class=\"sv-line\" x1=\"395\" y1=\"208.3\" x2=\"307.5\" y2=\"179.2\"/><line class=\"sv-line\" x1=\"240.8\" y1=\"179.2\" x2=\"307.5\" y2=\"179.2\"/><line class=\"sv-line\" x1=\"261.7\" y1=\"316.7\" x2=\"240.8\" y2=\"233.3\"/><line class=\"sv-line\" x1=\"240.8\" y1=\"233.3\" x2=\"240.8\" y2=\"179.2\"/><text class=\"sv-label\" x=\"220\" y=\"50\" text-anchor=\"middle\">One-point</text><line class=\"sv-grid\" x1=\"510\" y1=\"150\" x2=\"930\" y2=\"150\"/><text class=\"sv-small\" x=\"720\" y=\"136\" text-anchor=\"middle\">horizon</text><line class=\"sv-muted\" x1=\"766.4\" y1=\"218.4\" x2=\"910\" y2=\"150\"/><line class=\"sv-muted\" x1=\"766.4\" y1=\"170.5\" x2=\"910\" y2=\"150\"/><circle class=\"sv-accf\" cx=\"910\" cy=\"150\" r=\"7\"/><text class=\"sv-small\" x=\"910\" y=\"134\" text-anchor=\"middle\">VP</text><line class=\"sv-muted\" x1=\"660\" y1=\"218.4\" x2=\"530\" y2=\"150\"/><line class=\"sv-muted\" x1=\"660\" y1=\"170.5\" x2=\"530\" y2=\"150\"/><circle class=\"sv-accf\" cx=\"530\" cy=\"150\" r=\"7\"/><text class=\"sv-small\" x=\"530\" y=\"134\" text-anchor=\"middle\">VP</text><line class=\"sv-line\" x1=\"710.5\" y1=\"245\" x2=\"710.5\" y2=\"178.5\"/><line class=\"sv-line\" x1=\"766.4\" y1=\"218.4\" x2=\"766.4\" y2=\"170.5\"/><line class=\"sv-line\" x1=\"660\" y1=\"218.4\" x2=\"660\" y2=\"170.5\"/><line class=\"sv-line\" x1=\"710.5\" y1=\"245\" x2=\"766.4\" y2=\"218.4\"/><line class=\"sv-line\" x1=\"710.5\" y1=\"178.5\" x2=\"766.4\" y2=\"170.5\"/><line class=\"sv-line\" x1=\"710.5\" y1=\"245\" x2=\"660\" y2=\"218.4\"/><line class=\"sv-line\" x1=\"710.5\" y1=\"178.5\" x2=\"660\" y2=\"170.5\"/><line class=\"sv-line\" x1=\"766.4\" y1=\"170.5\" x2=\"714.7\" y2=\"166\"/><line class=\"sv-line\" x1=\"660\" y1=\"170.5\" x2=\"714.7\" y2=\"166\"/><text class=\"sv-label\" x=\"720\" y=\"50\" text-anchor=\"middle\">Two-point</text><text class=\"sv-small\" x=\"220\" y=\"400\" text-anchor=\"middle\">depth edges meet at one VP</text><text class=\"sv-small\" x=\"720\" y=\"400\" text-anchor=\"middle\">vertical edges stay vertical</text></svg>",
    cameraFrame: "<svg class=\"diagram\" viewBox=\"0 0 780 470\" role=\"img\" aria-label=\"Camera frame u, v, n placed at the eye; the camera looks along minus n toward the at point\"><line class=\"sv-thin\" x1=\"560\" y1=\"170\" x2=\"582.4\" y2=\"250.6\"/><polygon class=\"sv-dot\" points=\"586.1,264.1 576.3,252.3 588.4,248.9\"/><text class=\"sv-small\" x=\"589.1\" y=\"274.8\" text-anchor=\"middle\">x</text><line class=\"sv-thin\" x1=\"560\" y1=\"170\" x2=\"560\" y2=\"49.4\"/><polygon class=\"sv-dot\" points=\"560,35.4 566.3,49.4 553.7,49.4\"/><text class=\"sv-small\" x=\"560\" y=\"18.6\" text-anchor=\"middle\">y</text><line class=\"sv-thin\" x1=\"560\" y1=\"170\" x2=\"399.9\" y2=\"183\"/><polygon class=\"sv-dot\" points=\"385.9,184.1 399.4,176.7 400.4,189.3\"/><text class=\"sv-small\" x=\"362.2\" y=\"186\" text-anchor=\"middle\">z</text><line class=\"sv-grid\" x1=\"560\" y1=\"170\" x2=\"164.4\" y2=\"202.1\"/><line class=\"sv-grid\" x1=\"571.9\" y1=\"212.8\" x2=\"176.3\" y2=\"244.9\"/><line class=\"sv-grid\" x1=\"583.7\" y1=\"255.6\" x2=\"188.2\" y2=\"287.6\"/><line class=\"sv-grid\" x1=\"595.6\" y1=\"298.3\" x2=\"200\" y2=\"330.4\"/><line class=\"sv-grid\" x1=\"607.5\" y1=\"341.1\" x2=\"211.9\" y2=\"373.2\"/><line class=\"sv-grid\" x1=\"560\" y1=\"170\" x2=\"607.5\" y2=\"341.1\"/><line class=\"sv-grid\" x1=\"480.9\" y1=\"176.4\" x2=\"528.4\" y2=\"347.5\"/><line class=\"sv-grid\" x1=\"401.8\" y1=\"182.8\" x2=\"449.2\" y2=\"354\"/><line class=\"sv-grid\" x1=\"322.7\" y1=\"189.3\" x2=\"370.1\" y2=\"360.4\"/><line class=\"sv-grid\" x1=\"243.5\" y1=\"195.7\" x2=\"291\" y2=\"366.8\"/><line class=\"sv-grid\" x1=\"164.4\" y1=\"202.1\" x2=\"211.9\" y2=\"373.2\"/><line class=\"sv-muted\" x1=\"279.1\" y1=\"324\" x2=\"560\" y2=\"170\"/><circle class=\"sv-accf\" cx=\"560\" cy=\"170\" r=\"8\"/><text class=\"sv-label\" x=\"586\" y=\"158\" text-anchor=\"middle\">at</text><line class=\"sv-x\" x1=\"279.1\" y1=\"324\" x2=\"356.2\" y2=\"365.1\"/><polygon class=\"sv-xf\" points=\"370.3,372.6 352.8,371.4 359.6,358.7\"/><text class=\"sv-label\" x=\"390.2\" y=\"383.2\" text-anchor=\"middle\">u</text><line class=\"sv-y\" x1=\"279.1\" y1=\"324\" x2=\"279.1\" y2=\"232.3\"/><polygon class=\"sv-yf\" points=\"279.1,216.3 286.3,232.3 271.9,232.3\"/><text class=\"sv-label\" x=\"279.1\" y=\"196.1\" text-anchor=\"middle\">v</text><line class=\"sv-z\" x1=\"279.1\" y1=\"324\" x2=\"203.3\" y2=\"365.6\"/><polygon class=\"sv-zf\" points=\"189.3,373.3 199.8,359.3 206.8,371.9\"/><text class=\"sv-label\" x=\"172.4\" y=\"382.5\" text-anchor=\"middle\">n</text><circle class=\"sv-dot\" cx=\"279.1\" cy=\"324\" r=\"8\"/><text class=\"sv-label\" x=\"319.1\" y=\"332\" text-anchor=\"middle\">eye</text><text class=\"sv-small\" x=\"24\" y=\"40\" text-anchor=\"start\">eye = (3, 0, 4), at = (0, 0, 0)</text><text class=\"sv-small\" x=\"24\" y=\"72\" text-anchor=\"start\">n = (0.6, 0, 0.8)</text><text class=\"sv-small\" x=\"24\" y=\"104\" text-anchor=\"start\">u = (0.8, 0, −0.6)</text><text class=\"sv-small\" x=\"24\" y=\"136\" text-anchor=\"start\">v = (0, 1, 0)</text><text class=\"sv-small\" x=\"24\" y=\"168\" text-anchor=\"start\">dashed: viewing direction −n</text></svg>",
    volumes: "<svg class=\"diagram\" viewBox=\"0 0 960 420\" role=\"img\" aria-label=\"An orthographic box and a perspective frustum are both mapped to the canonical cube from minus one to one\"><polygon class=\"sv-soft\" points=\"136.6,225.1 170.5,258.9 170.5,201.4 136.6,167.5\"/><polygon class=\"sv-soft\" points=\"245.6,203.1 279.6,236.9 279.6,179.4 245.6,145.5\"/><line class=\"sv-thin\" x1=\"136.6\" y1=\"225.1\" x2=\"245.6\" y2=\"203.1\"/><line class=\"sv-thin\" x1=\"170.5\" y1=\"258.9\" x2=\"279.6\" y2=\"236.9\"/><line class=\"sv-thin\" x1=\"170.5\" y1=\"201.4\" x2=\"279.6\" y2=\"179.4\"/><line class=\"sv-thin\" x1=\"136.6\" y1=\"167.5\" x2=\"245.6\" y2=\"145.5\"/><circle class=\"sv-dot\" cx=\"120\" cy=\"220\" r=\"7\"/><text class=\"sv-small\" x=\"112\" y=\"254\" text-anchor=\"middle\">eye</text><line class=\"sv-muted\" x1=\"120\" y1=\"220\" x2=\"292.8\" y2=\"185.1\"/><polygon class=\"sv-dot\" points=\"304.6,182.8 293.9,190.4 291.7,179.8\"/><text class=\"sv-small\" x=\"321.4\" y=\"179.4\" text-anchor=\"middle\">−z</text><text class=\"sv-label\" x=\"170\" y=\"40\" text-anchor=\"middle\">ortho</text><text class=\"sv-small\" x=\"170\" y=\"72\" text-anchor=\"middle\">box</text><text class=\"sv-small\" x=\"170.5\" y=\"273.3\" text-anchor=\"middle\">near</text><text class=\"sv-small\" x=\"279.6\" y=\"251.3\" text-anchor=\"middle\">far</text><polygon class=\"sv-soft2\" points=\"533.7,210 591.5,267.5 591.5,172.5 533.7,114.9\"/><line class=\"sv-muted\" x1=\"420\" y1=\"220\" x2=\"446.8\" y2=\"217.6\"/><line class=\"sv-thin\" x1=\"446.8\" y1=\"217.6\" x2=\"533.7\" y2=\"210\"/><line class=\"sv-muted\" x1=\"420\" y1=\"220\" x2=\"460.4\" y2=\"231.2\"/><line class=\"sv-thin\" x1=\"460.4\" y1=\"231.2\" x2=\"591.5\" y2=\"267.5\"/><line class=\"sv-muted\" x1=\"420\" y1=\"220\" x2=\"460.4\" y2=\"208.8\"/><line class=\"sv-thin\" x1=\"460.4\" y1=\"208.8\" x2=\"591.5\" y2=\"172.5\"/><line class=\"sv-muted\" x1=\"420\" y1=\"220\" x2=\"446.8\" y2=\"195.3\"/><line class=\"sv-thin\" x1=\"446.8\" y1=\"195.3\" x2=\"533.7\" y2=\"114.9\"/><polygon class=\"sv-soft2\" points=\"446.8,217.6 460.4,231.2 460.4,208.8 446.8,195.3\"/><circle class=\"sv-dot\" cx=\"420\" cy=\"220\" r=\"7\"/><text class=\"sv-small\" x=\"412\" y=\"254\" text-anchor=\"middle\">COP</text><text class=\"sv-label\" x=\"480\" y=\"40\" text-anchor=\"middle\">frustum, perspective</text><text class=\"sv-small\" x=\"480\" y=\"72\" text-anchor=\"middle\">truncated pyramid</text><text class=\"sv-small\" x=\"453.6\" y=\"182.4\" text-anchor=\"middle\">near</text><text class=\"sv-small\" x=\"579.6\" y=\"294.5\" text-anchor=\"middle\">far</text><line class=\"sv-thin\" x1=\"825.8\" y1=\"254.7\" x2=\"917.6\" y2=\"285.9\"/><line class=\"sv-thin\" x1=\"825.8\" y1=\"254.7\" x2=\"825.8\" y2=\"139.7\"/><line class=\"sv-thin\" x1=\"825.8\" y1=\"254.7\" x2=\"742.4\" y2=\"289.1\"/><line class=\"sv-thin\" x1=\"742.4\" y1=\"289.1\" x2=\"834.2\" y2=\"320.3\"/><line class=\"sv-thin\" x1=\"742.4\" y1=\"289.1\" x2=\"742.4\" y2=\"174.1\"/><line class=\"sv-thin\" x1=\"825.8\" y1=\"139.7\" x2=\"742.4\" y2=\"174.1\"/><line class=\"sv-thin\" x1=\"825.8\" y1=\"139.7\" x2=\"917.6\" y2=\"170.9\"/><line class=\"sv-thin\" x1=\"917.6\" y1=\"285.9\" x2=\"917.6\" y2=\"170.9\"/><line class=\"sv-thin\" x1=\"917.6\" y1=\"285.9\" x2=\"834.2\" y2=\"320.3\"/><line class=\"sv-thin\" x1=\"742.4\" y1=\"174.1\" x2=\"834.2\" y2=\"205.3\"/><line class=\"sv-thin\" x1=\"834.2\" y1=\"320.3\" x2=\"834.2\" y2=\"205.3\"/><line class=\"sv-thin\" x1=\"917.6\" y1=\"170.9\" x2=\"834.2\" y2=\"205.3\"/><polygon class=\"sv-soft\" points=\"742.4,289.1 834.2,320.3 834.2,205.3 742.4,174.1\"/><line class=\"sv-x\" x1=\"830\" y1=\"230\" x2=\"896.6\" y2=\"252.7\"/><polygon class=\"sv-xf\" points=\"908,256.5 894.9,257.8 898.4,247.6\"/><line class=\"sv-y\" x1=\"830\" y1=\"230\" x2=\"830\" y2=\"144.3\"/><polygon class=\"sv-yf\" points=\"830,132.3 835.4,144.3 824.6,144.3\"/><line class=\"sv-z\" x1=\"830\" y1=\"230\" x2=\"761.9\" y2=\"258.1\"/><polygon class=\"sv-zf\" points=\"750.8,262.6 759.8,253.1 763.9,263\"/><text class=\"sv-label\" x=\"830\" y=\"40\" text-anchor=\"middle\">canonical cube</text><text class=\"sv-small\" x=\"830\" y=\"72\" text-anchor=\"middle\">NDC [−1, 1]³</text><line class=\"sv-acc\" x1=\"600\" y1=\"390\" x2=\"714\" y2=\"390\"/><polygon class=\"sv-accf\" points=\"730,390 714,397.2 714,382.8\"/><text class=\"sv-small\" x=\"665\" y=\"375\" text-anchor=\"middle\">normalize</text></svg>",
    simplePersp: "<svg class=\"diagram\" viewBox=\"0 0 820 400\" role=\"img\" aria-label=\"Side view of simple perspective: a point projects to the plane z equals d along a line through the center of projection\"><line class=\"sv-thin\" x1=\"71\" y1=\"320\" x2=\"760\" y2=\"320\"/><polygon class=\"sv-dot\" points=\"774,320 760,326.3 760,313.7\"/><text class=\"sv-small\" x=\"764.5\" y=\"353.3\" text-anchor=\"middle\">−z</text><line class=\"sv-thin\" x1=\"90\" y1=\"377\" x2=\"90\" y2=\"87\"/><polygon class=\"sv-dot\" points=\"90,73 96.3,87 83.7,87\"/><text class=\"sv-small\" x=\"70\" y=\"79\" text-anchor=\"middle\">y</text><line class=\"sv-line\" x1=\"375\" y1=\"377\" x2=\"375\" y2=\"73\"/><text class=\"sv-small\" x=\"387\" y=\"83\" text-anchor=\"start\">plane z = d</text><line class=\"sv-acc\" x1=\"90\" y1=\"320\" x2=\"717\" y2=\"111\"/><line class=\"sv-muted\" x1=\"717\" y1=\"111\" x2=\"717\" y2=\"320\"/><line class=\"sv-muted\" x1=\"375\" y1=\"225\" x2=\"375\" y2=\"320\"/><circle class=\"sv-acc2f\" cx=\"717\" cy=\"111\" r=\"8\"/><text class=\"sv-label\" x=\"733\" y=\"105\" text-anchor=\"start\">(y, z)</text><circle class=\"sv-accf\" cx=\"375\" cy=\"225\" r=\"8\"/><text class=\"sv-label\" x=\"361\" y=\"211\" text-anchor=\"end\">yₚ</text><circle class=\"sv-dot\" cx=\"90\" cy=\"320\" r=\"8\"/><text class=\"sv-small\" x=\"80\" y=\"360\" text-anchor=\"middle\">COP</text><text class=\"sv-small\" x=\"232.5\" y=\"360\" text-anchor=\"middle\">|d|</text><text class=\"sv-small\" x=\"498.5\" y=\"360\" text-anchor=\"middle\">|z|</text><text class=\"sv-small\" x=\"130\" y=\"30\" text-anchor=\"start\">similar triangles:</text><text class=\"sv-label\" x=\"130\" y=\"64\" text-anchor=\"start\">yₚ / d = y / z</text></svg>",
    depthCurve: "<svg class=\"diagram\" viewBox=\"0 0 780 440\" role=\"img\" aria-label=\"Graph of normalized device depth against distance: perspective depth rises steeply near the camera and flattens far away, unlike the straight line of an orthographic projection\"><line class=\"sv-thin\" x1=\"90\" y1=\"360\" x2=\"740\" y2=\"360\"/><line class=\"sv-thin\" x1=\"90\" y1=\"360\" x2=\"90\" y2=\"50\"/><line class=\"sv-grid\" x1=\"90\" y1=\"360\" x2=\"730\" y2=\"360\"/><text class=\"sv-small\" x=\"78\" y=\"368\" text-anchor=\"end\">−1</text><line class=\"sv-grid\" x1=\"90\" y1=\"210\" x2=\"730\" y2=\"210\"/><text class=\"sv-small\" x=\"78\" y=\"218\" text-anchor=\"end\">0</text><line class=\"sv-grid\" x1=\"90\" y1=\"60\" x2=\"730\" y2=\"60\"/><text class=\"sv-small\" x=\"78\" y=\"68\" text-anchor=\"end\">1</text><text class=\"sv-small\" x=\"102.8\" y=\"390\" text-anchor=\"middle\">1</text><text class=\"sv-small\" x=\"218\" y=\"390\" text-anchor=\"middle\">10</text><text class=\"sv-small\" x=\"346\" y=\"390\" text-anchor=\"middle\">20</text><text class=\"sv-small\" x=\"474\" y=\"390\" text-anchor=\"middle\">30</text><text class=\"sv-small\" x=\"602\" y=\"390\" text-anchor=\"middle\">40</text><text class=\"sv-small\" x=\"730\" y=\"390\" text-anchor=\"middle\">50</text><text class=\"sv-small\" x=\"410\" y=\"420\" text-anchor=\"middle\">distance in front of the camera, −zₑ  (near = 1, far = 50)</text><text class=\"sv-small\" x=\"30\" y=\"210\" text-anchor=\"middle\" transform=\"rotate(-90 30 210)\">z_ndc</text><polyline class=\"sv-acc\" points=\"102.8,360 106,298.8 109.2,258 112.4,228.8 115.6,206.9 118.8,189.9 122,176.3 125.2,165.2 128.4,155.9 131.6,148.1 134.8,141.3 138,135.5 141.2,130.4 144.4,125.9 147.6,121.9 150.8,118.3 154,115.1 157.2,112.2 160.4,109.5 163.6,107.1 166.8,104.9 170,102.9 173.2,101 176.4,99.2 179.6,97.6 182.8,96.1 186,94.7 189.2,93.4 192.4,92.1 195.6,91 198.8,89.9 202,88.9 205.2,87.9 208.4,87 211.6,86.1 214.8,85.3 218,84.5 221.2,83.7 224.4,83 227.6,82.4 230.8,81.7 234,81.1 237.2,80.5 240.4,79.9 243.6,79.4 246.8,78.9 250,78.4 253.2,77.9 256.4,77.4 259.6,77 262.8,76.6 266,76.1 269.2,75.7 272.4,75.4 275.6,75 278.8,74.6 282,74.3 285.2,74 288.4,73.6 291.6,73.3 294.8,73 298,72.7 301.2,72.4 304.4,72.2 307.6,71.9 310.8,71.6 314,71.4 317.2,71.1 320.4,70.9 323.6,70.7 326.8,70.4 330,70.2 333.2,70 336.4,69.8 339.6,69.6 342.8,69.4 346,69.2 349.2,69 352.4,68.8 355.6,68.6 358.8,68.5 362,68.3 365.2,68.1 368.4,68 371.6,67.8 374.8,67.6 378,67.5 381.2,67.3 384.4,67.2 387.6,67 390.8,66.9 394,66.8 397.2,66.6 400.4,66.5 403.6,66.4 406.8,66.2 410,66.1 413.2,66 416.4,65.9 419.6,65.8 422.8,65.7 426,65.5 429.2,65.4 432.4,65.3 435.6,65.2 438.8,65.1 442,65 445.2,64.9 448.4,64.8 451.6,64.7 454.8,64.6 458,64.5 461.2,64.4 464.4,64.3 467.6,64.3 470.8,64.2 474,64.1 477.2,64 480.4,63.9 483.6,63.8 486.8,63.8 490,63.7 493.2,63.6 496.4,63.5 499.6,63.4 502.8,63.4 506,63.3 509.2,63.2 512.4,63.2 515.6,63.1 518.8,63 522,62.9 525.2,62.9 528.4,62.8 531.6,62.8 534.8,62.7 538,62.6 541.2,62.6 544.4,62.5 547.6,62.4 550.8,62.4 554,62.3 557.2,62.3 560.4,62.2 563.6,62.2 566.8,62.1 570,62 573.2,62 576.4,61.9 579.6,61.9 582.8,61.8 586,61.8 589.2,61.7 592.4,61.7 595.6,61.6 598.8,61.6 602,61.5 605.2,61.5 608.4,61.4 611.6,61.4 614.8,61.3 618,61.3 621.2,61.3 624.4,61.2 627.6,61.2 630.8,61.1 634,61.1 637.2,61 640.4,61 643.6,61 646.8,60.9 650,60.9 653.2,60.8 656.4,60.8 659.6,60.8 662.8,60.7 666,60.7 669.2,60.6 672.4,60.6 675.6,60.6 678.8,60.5 682,60.5 685.2,60.5 688.4,60.4 691.6,60.4 694.8,60.4 698,60.3 701.2,60.3 704.4,60.3 707.6,60.2 710.8,60.2 714,60.2 717.2,60.1 720.4,60.1 723.6,60.1 726.8,60 730,60\"/><line class=\"sv-muted\" x1=\"102.8\" y1=\"360\" x2=\"730\" y2=\"60\"/><text class=\"sv-small\" x=\"550.8\" y=\"225\" text-anchor=\"start\">ortho: linear</text><text class=\"sv-small\" x=\"269.2\" y=\"93.5\" text-anchor=\"start\">perspective</text><circle class=\"sv-acc2f\" cx=\"115.6\" cy=\"206.9\" r=\"6\"/><text class=\"sv-small\" x=\"127.6\" y=\"232.9\" text-anchor=\"start\">d = 2 → 0.02</text></svg>",
    zbuffer: "<svg class=\"diagram\" viewBox=\"0 0 960 400\" role=\"img\" aria-label=\"Z-buffer at one pixel: the stored depth starts at the far value and is replaced only by nearer fragments, whatever the drawing order\"><circle class=\"sv-dot\" cx=\"60\" cy=\"200\" r=\"8\"/><text class=\"sv-small\" x=\"60\" y=\"238\" text-anchor=\"middle\">eye</text><line class=\"sv-line\" x1=\"160\" y1=\"70\" x2=\"160\" y2=\"330\"/><text class=\"sv-small\" x=\"160\" y=\"360\" text-anchor=\"middle\">image plane</text><rect class=\"sv-accf\" x=\"152\" y=\"190\" width=\"16\" height=\"20\"/><text class=\"sv-small\" x=\"160\" y=\"60\" text-anchor=\"middle\">pixel</text><line class=\"sv-muted\" x1=\"60\" y1=\"200\" x2=\"470\" y2=\"200\"/><circle class=\"sv-zf\" cx=\"270\" cy=\"200\" r=\"34\"/><text class=\"sv-small\" x=\"270\" y=\"140\" text-anchor=\"middle\">circle  z = 0.3</text><polygon class=\"sv-acc2f\" points=\"400,110 400,300 440,280\"/><text class=\"sv-small\" x=\"420\" y=\"330\" text-anchor=\"middle\">triangle  z = 0.7</text><text class=\"sv-small\" x=\"520\" y=\"40\" text-anchor=\"start\">depth buffer at this pixel</text><rect class=\"sv-soft\" x=\"520\" y=\"66\" width=\"40\" height=\"40\" rx=\"6\"/><text class=\"sv-small\" x=\"580\" y=\"82\" text-anchor=\"start\">cleared</text><text class=\"sv-small\" x=\"580\" y=\"110\" text-anchor=\"start\">1.0</text><rect class=\"sv-acc2f\" x=\"520\" y=\"148\" width=\"40\" height=\"40\" rx=\"6\"/><text class=\"sv-small\" x=\"580\" y=\"164\" text-anchor=\"start\">triangle arrives</text><text class=\"sv-small\" x=\"580\" y=\"192\" text-anchor=\"start\">0.7 < 1.0 → write</text><rect class=\"sv-zf\" x=\"520\" y=\"230\" width=\"40\" height=\"40\" rx=\"6\"/><text class=\"sv-small\" x=\"580\" y=\"246\" text-anchor=\"start\">circle arrives</text><text class=\"sv-small\" x=\"580\" y=\"274\" text-anchor=\"start\">0.3 < 0.7 → write</text><rect class=\"sv-zf\" x=\"520\" y=\"312\" width=\"40\" height=\"40\" rx=\"6\"/><text class=\"sv-small\" x=\"580\" y=\"328\" text-anchor=\"start\">(circle first, then</text><text class=\"sv-small\" x=\"580\" y=\"356\" text-anchor=\"start\">triangle: 0.7 > 0.3 → reject)</text></svg>",
    backface: "<svg class=\"diagram\" viewBox=\"0 0 760 380\" role=\"img\" aria-label=\"Back-face test: a face whose outward normal points toward the viewer has a positive dot product with the view vector\"><circle class=\"sv-dot\" cx=\"70\" cy=\"230\" r=\"8\"/><text class=\"sv-small\" x=\"70\" y=\"270\" text-anchor=\"middle\">eye</text><rect class=\"sv-soft\" x=\"380\" y=\"140\" width=\"180\" height=\"180\"/><line class=\"sv-acc\" x1=\"380\" y1=\"140\" x2=\"380\" y2=\"320\"/><text class=\"sv-small\" x=\"366\" y=\"130\" text-anchor=\"end\">front face</text><line class=\"sv-muted\" x1=\"560\" y1=\"140\" x2=\"560\" y2=\"320\"/><text class=\"sv-small\" x=\"574\" y=\"354\" text-anchor=\"start\">back face</text><line class=\"sv-acc2\" x1=\"380\" y1=\"230\" x2=\"306\" y2=\"230\"/><polygon class=\"sv-acc2f\" points=\"290,230 306,222.8 306,237.2\"/><text class=\"sv-label\" x=\"280\" y=\"214\" text-anchor=\"end\">n</text><line class=\"sv-acc2\" x1=\"560\" y1=\"230\" x2=\"634\" y2=\"230\"/><polygon class=\"sv-acc2f\" points=\"650,230 634,237.2 634,222.8\"/><text class=\"sv-label\" x=\"660\" y=\"214\" text-anchor=\"start\">n</text><line class=\"sv-z\" x1=\"380\" y1=\"270\" x2=\"276\" y2=\"263.1\"/><polygon class=\"sv-zf\" points=\"260,262 276.4,255.9 275.5,270.2\"/><text class=\"sv-label\" x=\"250\" y=\"300\" text-anchor=\"end\">v</text><line class=\"sv-z\" x1=\"560\" y1=\"270\" x2=\"466\" y2=\"266.6\"/><polygon class=\"sv-zf\" points=\"450,266 466.3,259.4 465.7,273.8\"/><text class=\"sv-label\" x=\"500\" y=\"256\" text-anchor=\"middle\">v</text><text class=\"sv-small\" x=\"480\" y=\"60\" text-anchor=\"middle\">n · v > 0 : front (kept)</text><text class=\"sv-small\" x=\"480\" y=\"92\" text-anchor=\"middle\">n · v < 0 : back (culled)</text><line class=\"sv-grid\" x1=\"70\" y1=\"230\" x2=\"380\" y2=\"270\"/></svg>",
    pipeline: "<svg class=\"diagram\" viewBox=\"0 0 960 190\" role=\"img\" aria-label=\"Coordinate systems in the viewing pipeline: object, eye, clip, normalized device, window\"><rect class=\"sv-soft\" x=\"20\" y=\"60\" width=\"140\" height=\"64\" rx=\"12\"/><text class=\"sv-label\" x=\"90\" y=\"101\" text-anchor=\"middle\">object</text><line class=\"sv-line\" x1=\"162\" y1=\"92\" x2=\"194\" y2=\"92\"/><polygon class=\"sv-dot\" points=\"208,92 194,98.3 194,85.7\"/><text class=\"sv-small\" x=\"185\" y=\"160\" text-anchor=\"middle\">model-view</text><rect class=\"sv-soft\" x=\"210\" y=\"60\" width=\"140\" height=\"64\" rx=\"12\"/><text class=\"sv-label\" x=\"280\" y=\"101\" text-anchor=\"middle\">eye</text><line class=\"sv-line\" x1=\"352\" y1=\"92\" x2=\"384\" y2=\"92\"/><polygon class=\"sv-dot\" points=\"398,92 384,98.3 384,85.7\"/><text class=\"sv-small\" x=\"375\" y=\"160\" text-anchor=\"middle\">projection</text><rect class=\"sv-soft2\" x=\"400\" y=\"60\" width=\"140\" height=\"64\" rx=\"12\"/><text class=\"sv-label\" x=\"470\" y=\"101\" text-anchor=\"middle\">clip</text><line class=\"sv-line\" x1=\"542\" y1=\"92\" x2=\"574\" y2=\"92\"/><polygon class=\"sv-dot\" points=\"588,92 574,98.3 574,85.7\"/><text class=\"sv-small\" x=\"565\" y=\"160\" text-anchor=\"middle\">÷ w</text><rect class=\"sv-soft\" x=\"590\" y=\"60\" width=\"140\" height=\"64\" rx=\"12\"/><text class=\"sv-label\" x=\"660\" y=\"101\" text-anchor=\"middle\">NDC</text><line class=\"sv-line\" x1=\"732\" y1=\"92\" x2=\"764\" y2=\"92\"/><polygon class=\"sv-dot\" points=\"778,92 764,98.3 764,85.7\"/><text class=\"sv-small\" x=\"755\" y=\"160\" text-anchor=\"middle\">viewport</text><rect class=\"sv-soft\" x=\"780\" y=\"60\" width=\"140\" height=\"64\" rx=\"12\"/><text class=\"sv-label\" x=\"850\" y=\"101\" text-anchor=\"middle\">window</text><text class=\"sv-small\" x=\"470\" y=\"36\" text-anchor=\"middle\">vertex shader writes gl_Position here</text></svg>",
    oblique: "<svg class=\"diagram\" viewBox=\"0 0 820 360\" role=\"img\" aria-label=\"Top view of an oblique projector meeting the projection plane at angle theta\"><line class=\"sv-line\" x1=\"56\" y1=\"300\" x2=\"720\" y2=\"300\"/><text class=\"sv-small\" x=\"704\" y=\"336\" text-anchor=\"end\">plane z = 0</text><line class=\"sv-muted\" x1=\"240\" y1=\"92\" x2=\"240\" y2=\"300\"/><text class=\"sv-label\" x=\"240\" y=\"334\" text-anchor=\"middle\">x</text><line class=\"sv-acc\" x1=\"240\" y1=\"92\" x2=\"404.2\" y2=\"287.7\"/><polygon class=\"sv-accf\" points=\"414.5,300 398.7,292.4 409.8,283.1\"/><text class=\"sv-label\" x=\"414.5\" y=\"334\" text-anchor=\"middle\">xₚ</text><circle class=\"sv-acc2f\" cx=\"240\" cy=\"92\" r=\"8\"/><text class=\"sv-label\" x=\"226\" y=\"84\" text-anchor=\"end\">(x, z)</text><path class=\"sv-thin\" d=\"M 358.5 300 A 56 56 0 0 1 378.5 257.1\"/><text class=\"sv-label\" x=\"340.5\" y=\"282\" text-anchor=\"middle\">θ</text><text class=\"sv-label\" x=\"488\" y=\"68\" text-anchor=\"start\">top view</text><text class=\"sv-label\" x=\"488\" y=\"116\" text-anchor=\"start\">xₚ = x + z cot θ</text><text class=\"sv-small\" x=\"488\" y=\"164\" text-anchor=\"start\">θ = 90°: orthographic</text></svg>",
    shadow: "<svg class=\"diagram\" viewBox=\"0 0 660 380\" role=\"img\" aria-label=\"A shadow is the perspective projection of a polygon onto the ground with the light as center of projection\"><line class=\"sv-line\" x1=\"42\" y1=\"330\" x2=\"614\" y2=\"330\"/><text class=\"sv-small\" x=\"601\" y=\"369\" text-anchor=\"end\">ground y = 0</text><line class=\"sv-grid\" x1=\"120\" y1=\"330\" x2=\"120\" y2=\"31\"/><line class=\"sv-muted\" x1=\"120\" y1=\"70\" x2=\"250\" y2=\"330\"/><line class=\"sv-muted\" x1=\"120\" y1=\"70\" x2=\"380\" y2=\"330\"/><line class=\"sv-acc2\" x1=\"185\" y1=\"200\" x2=\"250\" y2=\"200\"/><text class=\"sv-small\" x=\"173\" y=\"208\" text-anchor=\"end\">polygon</text><line class=\"sv-x\" x1=\"250\" y1=\"330\" x2=\"380\" y2=\"330\"/><text class=\"sv-small\" x=\"315\" y=\"364\" text-anchor=\"middle\">shadow</text><circle class=\"sv-acc2f\" cx=\"120\" cy=\"70\" r=\"12\"/><text class=\"sv-small\" x=\"142\" y=\"60\" text-anchor=\"start\">light (0, 2, 0)</text><text class=\"sv-small\" x=\"256\" y=\"184\" text-anchor=\"start\">(1, 1, 0)</text><text class=\"sv-small\" x=\"390\" y=\"318\" text-anchor=\"start\">(2, 0, 0)</text><text class=\"sv-small\" x=\"120\" y=\"364\" text-anchor=\"middle\">0</text></svg>",
    cyclicBars: "<svg class=\"diagram\" viewBox=\"0 0 620 420\" role=\"img\" aria-label=\"Three polygons that overlap cyclically: red over green, green over blue, blue over red\"><defs><clipPath id=\"ch5-cyc-clip\"><polygon points=\"135,156 465,156 465,104 135,104\"/></clipPath></defs><polygon class=\"sv-zf\" points=\"344.4,364.9 179.4,79.1 134.4,105.1 299.4,390.9\"/><polygon class=\"sv-yf\" points=\"420.6,79.1 255.6,364.9 300.6,390.9 465.6,105.1\"/><polygon class=\"sv-xf\" points=\"135,156 465,156 465,104 135,104\"/><g clip-path=\"url(#ch5-cyc-clip)\"><polygon class=\"sv-zf\" points=\"344.4,364.9 179.4,79.1 134.4,105.1 299.4,390.9\"/></g></svg>",
    cyclic: "<svg class=\"diagram\" viewBox=\"0 0 900 420\" role=\"img\" aria-label=\"Three polygons that overlap cyclically, so no depth order can be found for the painter’s algorithm\"><defs><clipPath id=\"ch5-cyc-clip\"><polygon points=\"135,156 465,156 465,104 135,104\"/></clipPath></defs><polygon class=\"sv-zf\" points=\"344.4,364.9 179.4,79.1 134.4,105.1 299.4,390.9\"/><polygon class=\"sv-yf\" points=\"420.6,79.1 255.6,364.9 300.6,390.9 465.6,105.1\"/><polygon class=\"sv-xf\" points=\"135,156 465,156 465,104 135,104\"/><g clip-path=\"url(#ch5-cyc-clip)\"><polygon class=\"sv-zf\" points=\"344.4,364.9 179.4,79.1 134.4,105.1 299.4,390.9\"/></g><text class=\"sv-small\" x=\"640\" y=\"150\" text-anchor=\"start\">red covers green,</text><text class=\"sv-small\" x=\"640\" y=\"182\" text-anchor=\"start\">green covers blue,</text><text class=\"sv-small\" x=\"640\" y=\"214\" text-anchor=\"start\">blue covers red:</text><text class=\"sv-small\" x=\"640\" y=\"262\" text-anchor=\"start\">no back-to-front</text><text class=\"sv-small\" x=\"640\" y=\"294\" text-anchor=\"start\">order exists</text></svg>",
  };

window.LECTURES = window.LECTURES || [];
window.LECTURES.push({
  id: 'ch5', num: 5, title: 'Viewing', weeks: 'Weeks 8-9', exam: 'final',
  topics: ['viewing', 'projection', 'hsr'],
  summary: 'How a 3D scene becomes a 2D picture: classical views, placing the camera with lookAt, orthographic and perspective projection matrices, normalization to the canonical cube, and hidden-surface removal with the z-buffer.',
  objectives: [
    'Classify a picture as multiview orthographic, isometric, dimetric, trimetric, oblique, or one-, two- or three-point perspective, and explain what each view preserves.',
    'Explain why moving the camera is the same as applying the inverse transformation to the objects, and why the camera transformation is a rigid-body transformation.',
    'Compute the camera basis u, v, n and the view matrix produced by lookAt(eye, at, up), and state which sign convention for n is being used.',
    'Build and apply ortho(l, r, b, t, n, f), and explain projection normalization and the canonical view volume.',
    'Project points with the simple perspective matrix, convert between fovy and frustum parameters, and follow a vertex through clip coordinates, perspective division, NDC and the viewport.',
    'Explain why perspective depth is nonlinear in NDC and why a tiny near distance ruins depth precision.',
    'Describe back-face culling, the z-buffer algorithm, the painter\'s algorithm and its failure cases, and the WebGL calls that control them.',
    'Display a height-field mesh as lines over filled polygons, and fix broken lines with polygon offset.',
  ],
  prereqs: [
    { text: 'Homogeneous coordinates and 4x4 matrices', link: '#/lectures/ch4/homogeneous' },
    { text: 'The synthetic-camera model', link: '#/lectures/ch1/synthetic-camera' },
  ],
  intro: String.raw`<p>Up to now every WebGL program drew inside the default cube from $-1$ to $1$ in each axis, seen by a camera sitting at the origin and looking down the negative $z$ axis. That works for flat pictures but not for a real scene: a building measured in meters, a camera that walks around it, and a picture where far things look smaller. This chapter gives you the tools to do that.</p>
<p>The idea is simple and is the same one a photographer uses. First you <b>put the camera somewhere and point it</b> (that is the model-view matrix, usually built by <code>lookAt</code>). Then you <b>choose a lens</b> (that is the projection matrix, built by <code>ortho</code>, <code>frustum</code> or <code>perspective</code>). The projection matrix squeezes whatever the lens can see into the same standard cube that you already know, so the rest of the pipeline never changes. Finally, the GPU has to decide which surface is in front at every pixel; that is hidden-surface removal, done in WebGL by the z-buffer.</p>
<p>Along the way you will meet the classical views that architects and engineers draw by hand (isometric drawings, one-point and two-point perspective), and you will see why perspective depth behaves strangely in the depth buffer. This is final-exam material, and the Week 8 and Week 9 quizzes focused on it, so the worked examples below go slowly and use real numbers.</p>`,
  sections: [
    { id: 'classical', title: 'Classical viewing: projectors, the COP and planar projections', topic: 'projection',
      html: String.raw`<p>Every view, whether drawn by hand or by a GPU, has the same four ingredients: <b>objects</b>, a <b>viewer</b>, <b>projectors</b> and a <b>projection surface</b>. A projector is a line that starts at a point on an object and carries that point to the picture. In almost everything we do the projectors are straight lines and the surface is a flat plane, so the views are called <b>planar geometric projections</b>.</p>
<p>The projectors either meet at a single point or they do not. If they meet at a finite point, that point is the <b>center of projection (COP)</b>; it plays the role of the lens center of a camera or the pupil of an eye, and the view is a <b>perspective</b> view. If you slide the COP farther and farther away, the projectors become more and more parallel. In the limit the COP is at infinity, the projectors share one <b>direction of projection (DOP)</b>, and the view is a <b>parallel</b> view.</p>`
      + SVG.projectors + String.raw`
<p>Both families map straight lines to straight lines. Neither one preserves angles in general. Parallel views keep parallel lines parallel; perspective views do not (parallel lines that are not parallel to the projection plane meet at a vanishing point).</p>
<p>Classical drafting gives many named views. They look like different methods, but they are all one of these two families with a particular placement of the object relative to the projection plane. The tree below is worth memorizing, because quiz questions name a view and ask what is true about it.</p>`
      + SVG.taxonomy + String.raw`
<div class="callout">Classical views are defined by a special relationship between the object's <b>principal faces</b> (front, top, side of a box-like object) and the projection plane. In computer graphics the object and the camera are specified independently, so a "classical view" is just a particular camera placement.</div>` },

    { id: 'classical-views', title: 'Parallel and perspective views and what each one preserves', topic: 'projection',
      html: String.raw`<h4>Parallel views</h4>
<ul>
<li><b>Multiview orthographic.</b> Projectors are perpendicular to the plane, and the plane is parallel to one principal face. You usually draw three views (front, top, side). Faces parallel to the plane keep their true lengths and true angles, which is why engineering working drawings use this view. The price: one view alone hides the object's depth, so a reader needs several views and some skill.</li>
<li><b>Axonometric.</b> Projectors are still perpendicular to the plane, but the object is tilted so that several principal faces show at once. Look at the three edges that meet at the corner nearest you. If the plane is placed symmetrically with respect to all three faces at that corner, the three projected edges make equal angles of $120^\circ$ and are shortened by the same factor: an <b>isometric</b> view. Symmetric with respect to two faces gives two equal angles: <b>dimetric</b>. No symmetry: <b>trimetric</b>, with three different angles and three different shortening factors. Parallel lines stay parallel, but a circle becomes an ellipse.</li>
<li><b>Oblique.</b> Projectors are parallel to each other but hit the plane at an angle other than $90^\circ$. A face parallel to the plane keeps its true shape (a circle stays a circle), and you still see the other faces. Oblique views are hard to draw by hand and look slightly unnatural, because real lenses keep the film parallel to the lens.</li>
</ul>`
      + SVG.axonometric + String.raw`
<p>The isometric case is the one tested: a quiz showed a cube with three marked angles $\theta_1 = \theta_2 = \theta_3$ and asked which view has equal angles. The answer is isometric. Because the shortening is the same along all three axes, you can still measure lengths along the axes, which is why isometric drawings are popular for mechanical parts.</p>
<h4>Perspective views</h4>
<p>All perspective views show <b>diminution</b>: the farther an object is from the COP, the smaller its image. That is what makes them look natural, and it is also why you cannot take measurements from them: the shrinking depends on distance. Lines that are parallel to each other but not parallel to the projection plane converge to a <b>vanishing point</b>.</p>
<p>A box-like object has three principal directions. Count how many of them are <i>not</i> parallel to the projection plane; that is the number of vanishing points.</p>
<ul>
<li><b>One-point</b>: two principal directions are parallel to the plane (the front face is seen square-on); only the depth edges converge.</li>
<li><b>Two-point</b>: one direction (usually vertical) is parallel to the plane; vertical edges stay vertical and the two horizontal directions converge to two points on the horizon.</li>
<li><b>Three-point</b>: no principal direction is parallel to the plane, for example looking up at a skyscraper; all three families converge.</li>
</ul>`
      + SVG.vanishing + String.raw`
<table><tr><th>View</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td>Multiview orthographic</td><td>True lengths and angles on faces parallel to the plane</td><td>One view hides depth; needs several views</td></tr>
<tr><td>Axonometric</td><td>Several faces at once; lengths measurable along axes</td><td>Angles distorted; circles become ellipses; looks unnatural</td></tr>
<tr><td>Oblique</td><td>True shape of the front face plus a view of the sides</td><td>Unnatural look; hard to draw by hand</td></tr>
<tr><td>Perspective</td><td>Natural, realistic look</td><td>Sizes depend on distance, so no measurements; parallel lines converge</td></tr></table>
<div class="callout">The Week 8 quiz showed two city-builder screenshots. The one whose building edges converge is perspective; the one where all parallel edges stay parallel and distant buildings are not smaller is a parallel (orthographic, in fact axonometric) view.</div>` },

    { id: 'computer-viewing', title: 'Viewing with a computer: camera first, then lens', topic: 'viewing',
      html: String.raw`<p>A computer graphics API does not offer "isometric" or "two-point perspective" buttons. It offers two independent jobs:</p>
<ol>
<li><b>Position and orient the camera.</b> This is the job of the <b>model-view matrix</b>. After it, vertices are in <b>eye (camera) coordinates</b>: the camera sits at the origin and looks down $-z$.</li>
<li><b>Apply the projection.</b> This is the job of the <b>projection matrix</b>. It performs the orthographic or perspective projection and maps the chosen view volume (described in camera coordinates) into the clipping cube. The result is <b>clip coordinates</b>.</li>
</ol>
<p>After that the fixed hardware takes over: clipping, the <b>perspective division</b> by $w$, which gives <b>normalized device coordinates (NDC)</b> in the cube $[-1,1]^3$, and finally the viewport transformation to window (pixel) coordinates.</p>`
      + SVG.pipeline + String.raw`
<p>In the vertex shader this is one line, and the order matters because matrices act on column vectors: the matrix nearest the vertex acts first.</p>
<pre class="code" data-lang="glsl">gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;</pre>
<div class="callout warn">Writing <code>uModelViewMatrix * uProjectionMatrix * aPosition</code> applies the projection first, to object coordinates, which is meaningless. A Week 8 quiz question asked you to find exactly this bug in a shader.</div>
<p>Two other facts from the textbook are useful. First, if you never set a projection matrix (identity), you get an orthographic projection of the default cube: that is what all the Chapter 2 to 4 programs were doing. Second, the default camera can "see" things behind it if they lie inside the cube, because an identity projection does not care about the sign of $z$. Also note: clip coordinates are <i>not</i> normalized; only after dividing by $w$ do you get NDC (a practice-exam statement claimed the opposite and was false).</p>` },

    { id: 'camera-position', title: 'Positioning the camera: moving the camera means moving the world the other way', topic: 'viewing',
      html: String.raw`<p>With an identity model-view matrix the camera frame and the object frame are the same: camera at the origin, looking down $-z$, with $+y$ up. Objects are usually built around the origin, so the camera starts <i>inside</i> them. We must separate the two, and there are two equivalent ways to think about it:</p>
<ul>
<li><b>Move the camera</b> back along $+z$ by a distance $d$, or</li>
<li><b>Move the objects</b> forward along $-z$ by $d$.</li>
</ul>
<p>Both give the same picture, because only the relative position matters. The matrix we load is the one that moves the objects: $T(0,0,-d)$. In general, if moving the camera is the transformation $C$, the model-view matrix is $C^{-1}$. That is the "inverse transform" rule: <b>moving the camera by $M$ is the same as applying $M^{-1}$ to every object.</b></p>
<p>Example: to look at an object centered at the origin from the positive $x$ axis, the camera must turn to face $-x$ and back away. In terms of the objects: rotate them by $-90^\circ$ about $y$ (so the side that faced $+x$ now faces $+z$, toward the camera), then push them away. Written as code, the transformation applied last is written first:</p>
<pre class="code" data-lang="javascript">modelViewMatrix = mult(translate(0, 0, -d), rotateY(-90));</pre>
<p>Only rotations and translations are used, so lengths and angles are unchanged: the camera transformation is a <b>rigid-body transformation</b> (Week 8 quiz). Rotations and translations do not commute, so the order matters: $TR \ne RT$ in general.</p>
<p>The textbook builds an isometric view this way: rotate the cube $45^\circ$ about $y$, then about $35.26^\circ$ about $x$ (the angle whose tangent is $1/\sqrt{2}$), then translate it away. Working out such angles by hand is awkward, which is why APIs offer a function that takes points instead of angles: <code>lookAt</code>.</p>
<div class="callout">Rotating and translating the camera never changes the size of an orthographic image, but it can move objects out of the view volume, because the clipping planes are measured from the camera.</div>` },

    { id: 'lookat', title: 'The lookAt function and the camera frame u, v, n', topic: 'viewing',
      html: String.raw`<p><code>lookAt(eye, at, up)</code> describes the camera with three things you actually know: where the camera is (<b>eye</b>), a point it looks at (<b>at</b>), and roughly which way is up (<b>up</b>, the view-up vector). From them it builds an orthonormal camera frame and returns the model-view (view) matrix.</p>
<h4>Building the frame (textbook and MV.js convention)</h4>
$$n = \frac{eye - at}{|eye - at|},\qquad u = \frac{up \times n}{|up \times n|},\qquad v = n \times u$$
<ul>
<li>$n$ points from the at point back toward the eye, so the camera looks along $-n$. In camera coordinates $n$ becomes the $+z$ axis, which is why the camera looks down $-z$.</li>
<li>$u$ is perpendicular to both the up vector and $n$: it is the camera's "right" direction and becomes $+x$.</li>
<li>$v = n \times u$ is the true up direction of the camera, perpendicular to the other two. It is the part of the up vector that lies in the image plane; the given up vector does not have to be perpendicular to the viewing direction, only not parallel to it.</li>
</ul>
<p>$u$, $v$, $n$ form a right-handed frame: $u \times v = n$.</p>`
      + SVG.cameraFrame + String.raw`
<h4>The matrix</h4>
<p>To express a world point in camera coordinates, first move the eye to the origin with $T(-eye)$, then rotate so that $u, v, n$ line up with $x, y, z$. That rotation has $u$, $v$, $n$ as its <b>rows</b> (its inverse, the transpose, has them as columns and would rotate the axes onto $u, v, n$).</p>
$$V = R\,T(-eye) = \begin{bmatrix} u_x & u_y & u_z & -u\cdot eye \\ v_x & v_y & v_z & -v\cdot eye \\ n_x & n_y & n_z & -n\cdot eye \\ 0 & 0 & 0 & 1 \end{bmatrix}$$
<p>Check: $V\,eye = (0,0,0,1)$, so the eye goes to the origin, and the at point goes to $(0,0,-|eye-at|)$, straight ahead on the $-z$ axis.</p>
<h4>The other convention (watch the signs)</h4>
<p>The textbook's own derivation in the look-at section starts from the viewing direction $at - eye$, and some instructor exam options define $n$ that way: $n' = \frac{at-eye}{|at-eye|}$, pointing <i>from the eye toward the at point</i>. If you then compute $u' = up \times n'$ and $v' = n' \times u'$ with the same formulas, you get</p>
$$n' = -n,\qquad u' = -u,\qquad v' = v.$$
<p>Both $n$ and $u$ flip sign (because $u$ is computed from $n$), and $v$ is unchanged (two sign flips cancel). So when an exam question gives four candidate sets of $u, v, n$, first compute $at - eye$ and $eye - at$, see which one the options use, and stay consistent. In Practice Exam 2 the correct option used $n = (at-eye)/|at-eye|$. The matrix that MV.js <code>lookAt</code> builds is the same in both descriptions; only the names of the vectors differ.</p>
<div class="callout warn">If the up vector is parallel to the viewing direction (for example eye $=(0,5,0)$, at $=(0,0,0)$, up $=(0,1,0)$), then $up \times n = 0$ and the frame is undefined. Pick a different up vector, such as $(0,0,-1)$.</div>
<h4>Why up matters: the spinning pilot</h4>
<p>A Week 8 quiz described a pilot looking at a bird that flies ahead at the same speed. The plane starts to spin (roll). The pilot's position (eye) and the bird (at) do not change, yet the picture rotates. The only lookAt parameter that changed is <b>up</b>: it controls the twist of the camera about its line of sight.</p>
<h4>Other camera APIs</h4>
<ul>
<li><b>VRP, VPN, VUP</b> (from the PHIGS standard): a view reference point (the camera position), a view-plane normal (the direction of $n$) and a view-up vector. lookAt is the special case where the VPN comes from two points.</li>
<li><b>Roll, pitch, yaw</b>: a flight simulator describes orientation by three rotation angles about the vehicle's own axes; the view matrix is a translation plus three simple rotations.</li>
<li><b>Elevation and azimuth</b> (plus a twist angle): natural when orbiting an object or describing a star in the sky. Elevation is the angle above the viewer's plane; azimuth is the angle measured within that plane. The textbook's interactive viewer places the eye in polar coordinates around the origin and calls lookAt every frame.</li>
</ul>` },

    { id: 'ortho', title: 'Parallel projections: ortho, normalization and oblique views', topic: 'projection',
      html: String.raw`<h4>The simplest orthogonal projection</h4>
<p>Project onto the plane $z=0$ along $z$: keep $x$ and $y$, throw away $z$. In homogeneous coordinates</p>
$$M_{orth} = \begin{bmatrix}1&0&0&0\\0&1&0&0\\0&0&0&0\\0&0&0&1\end{bmatrix}.$$
<p>The GPU effectively applies this fixed projection to everything inside the default cube. So instead of building a different projection for every situation, we transform the scene so that the part we want to see lands inside that cube. That is <b>projection normalization</b>.</p>
<h4>ortho(left, right, bottom, top, near, far)</h4>
<p>The view volume is a box in camera coordinates: $x$ from left to right, $y$ from bottom to top, and $z$ from $-near$ to $-far$ (the camera looks down $-z$, and near and far are <i>distances</i> in front of it). The function returns the matrix $N = S\,T$ that</p>
<ol><li>translates the center of the box to the origin: $T\big(-\frac{r+l}{2}, -\frac{t+b}{2}, \frac{f+n}{2}\big)$, then</li>
<li>scales each side to length 2: $S\big(\frac{2}{r-l}, \frac{2}{t-b}, \frac{2}{n-f}\big)$.</li></ol>
$$N = \begin{bmatrix} \frac{2}{r-l} & 0 & 0 & -\frac{r+l}{r-l} \\ 0 & \frac{2}{t-b} & 0 & -\frac{t+b}{t-b} \\ 0 & 0 & -\frac{2}{f-n} & -\frac{f+n}{f-n} \\ 0&0&0&1 \end{bmatrix}$$
<p>The negative $z$ scale is the flip from right-handed camera coordinates to left-handed clip coordinates: the near plane $z=-n$ goes to $-1$ and the far plane $z=-f$ goes to $+1$, so larger NDC depth means farther away. Only translation and scaling are needed (a practice-exam question asked for exactly these two words). The $w$ component stays 1, so this is affine and depth is mapped <b>linearly</b>.</p>`
      + SVG.volumes + String.raw`
<p>The target cube is the <b>canonical view volume</b>. Its advantages: one pipeline serves both parallel and perspective views (load a different matrix, nothing else changes), and clipping against axis-aligned planes $\pm1$ is simple. The Week 8 quiz stated both facts: normalization allows a single pipeline, and it effectively converts every projection into an orthogonal projection of the default volume. Both are true.</p>
<div class="callout warn">If the rectangle given to ortho does not have the same aspect ratio as the viewport, the image is stretched, because the rectangle is always squeezed into the square NDC range and then spread over the whole viewport.</div>
<h4>Oblique projections: shear, then project</h4>
<p>An oblique projector meets the plane $z=0$ at angle $\theta$ in the top view and $\phi$ in the side view. From the top view, $\tan\theta = z/(x_p - x)$, so</p>
$$x_p = x + z\cot\theta,\qquad y_p = y + z\cot\phi,\qquad z_p = 0.$$`
      + SVG.oblique + String.raw`
<p>The matrix factors into a <b>shear</b> followed by the orthographic projection:</p>
$$P = M_{orth}\,H(\theta,\phi),\qquad H(\theta,\phi) = \begin{bmatrix}1&0&\cot\theta&0\\0&1&\cot\phi&0\\0&0&1&0\\0&0&0&1\end{bmatrix}.$$
<p>The shear tilts the objects (and the oblique view volume) so that the projectors become perpendicular to the plane; then an ordinary orthographic projection of the sheared object gives the oblique view of the original. For a complete projection matrix the textbook inserts the same scale and translate as ortho: $N = M_{orth}\,S\,T\,H$. For example, with $\cot\theta = \cot\phi = 0.5$ the point $(2, 1, -2)$ goes to $x_p = 2 + (-2)(0.5) = 1$, $y_p = 1 + (-2)(0.5) = 0$. With $\theta = \phi = 90^\circ$ the cotangents are 0 and the shear is the identity: an orthographic view.</p>` },

    { id: 'simple-perspective', title: 'Simple perspective: the divide by z', topic: 'projection',
      html: String.raw`<p>Put the COP at the origin of the camera frame, looking down $-z$, and put the projection plane at $z = d$. Because the plane is in front of the camera, $d$ is negative. A point $(x,y,z)$ travels along the line through the origin until it hits the plane.</p>`
      + SVG.simplePersp + String.raw`
<p>Similar triangles in the side view give $y_p/d = y/z$, and the top view gives the same for $x$:</p>
$$x_p = \frac{x}{z/d},\qquad y_p = \frac{y}{z/d},\qquad z_p = d.$$
<p>Dividing by $z$ is what makes far objects small. It is not linear, so no ordinary affine matrix can do it. Homogeneous coordinates solve this: let the matrix change $w$, and divide by $w$ at the end.</p>
$$M = \begin{bmatrix}1&0&0&0\\0&1&0&0\\0&0&1&0\\0&0&\frac1d&0\end{bmatrix},\qquad M\begin{bmatrix}x\\y\\z\\1\end{bmatrix} = \begin{bmatrix}x\\y\\z\\ z/d\end{bmatrix} \;\to\; \Big(\frac{x}{z/d},\ \frac{y}{z/d},\ d\Big).$$
<p>The last step, dividing the first three components by the fourth, is the <b>perspective division</b>, and the GPU does it automatically after the vertex shader. Three properties are tested often:</p>
<ul><li>Perspective projection <b>preserves lines</b> (a line maps to a line).</li>
<li>It is <b>not affine</b>: parallel lines can meet (vanishing points), and equal spacing is not preserved.</li>
<li>It is <b>not invertible</b>: every point on a projector lands on the same image point, so depth is lost. (The matrix $M$ is singular.) The WebGL version below fixes this by keeping a depth value.</li></ul>
<h4>Perspective or parallel in practice?</h4>
<p>A wide-angle lens (large field of view) gives dramatic perspective: near things look huge compared to far things. A telephoto lens (small field of view, camera far away) gives a flat image that is close to a parallel view. Use perspective for realism (games, walkthroughs, animation, architecture presentations). Use parallel views when measurements matter (CAD, engineering drawings, isometric games and maps) or for 2D overlays. In WebGL the only difference is which matrix you load as the projection matrix.</p>` },

    { id: 'webgl-perspective', title: 'Perspective in WebGL: frustum and perspective', topic: 'projection',
      html: String.raw`<p>A real camera only sees what lies inside its field of view: an infinite pyramid with its apex at the COP. Adding a near and a far clipping plane cuts it into a <b>frustum</b> (a truncated pyramid). That frustum is the perspective view volume.</p>
<h4>frustum(left, right, bottom, top, near, far)</h4>
<p>The parameters have the same names as ortho but a different meaning: left, right, bottom and top are measured <b>on the near plane</b> $z=-near$. near and far are positive distances from the COP, and we need $far > near > 0$. The frustum need not be symmetric, which is useful for stereo pairs and tiled displays.</p>
<h4>perspective(fovy, aspect, near, far)</h4>
<p>Most of the time we want a symmetric frustum, and it is easier to think in terms of an angle. <code>perspective</code> takes the vertical field of view <b>fovy</b> (the angle between the top and bottom planes, in degrees in MV.js), the <b>aspect</b> ratio width/height, and near and far. From the side view, half of fovy subtends top over near:</p>
$$top = near\cdot\tan\frac{fovy}{2},\quad bottom = -top,\quad right = top\cdot aspect,\quad left = -right.$$
<p>So <code>perspective</code> is a simplified version of <code>frustum</code> (Week 8 quiz): it always produces a frustum symmetric about the $z$ axis and needs fewer parameters. Going the other way, a symmetric frustum has $fovy = 2\arctan(top/near)$ and $aspect = (right-left)/(top-bottom)$.</p>
<div class="callout warn">Set aspect to the canvas width divided by its height. If the canvas is 900 by 600 and you pass aspect 1, a circle is drawn as a wide ellipse. Also note that a larger fovy shows more of the scene, so each object looks smaller (zooming out).</div>
<p>Some printings of the textbook write $top = near\cdot\tan(fovy)$; the half angle is correct, and it is what MV.js computes.</p>` },

    { id: 'perspective-matrix', title: 'The perspective matrix, nonlinear depth, and the path to the screen', topic: 'projection',
      html: String.raw`<h4>Perspective normalization</h4>
<p>We want perspective to reuse the parallel pipeline. The trick is to <b>distort the objects</b> so that an orthographic projection of the distorted scene looks exactly like a perspective projection of the original. Start with the symmetric frustum whose sides are the planes $x=\pm z$ and $y=\pm z$ (a $90^\circ$ field of view) and the matrix</p>
$$N = \begin{bmatrix}1&0&0&0\\0&1&0&0\\0&0&\alpha&\beta\\0&0&-1&0\end{bmatrix},\qquad N\begin{bmatrix}x\\y\\z\\1\end{bmatrix} = \begin{bmatrix}x\\y\\ \alpha z+\beta\\ -z\end{bmatrix}.$$
<p>After division by $w=-z$: $x'' = -x/z$ and $y'' = -y/z$ (exactly the perspective projection onto the plane $z=-1$), and $z'' = -\alpha - \beta/z$. Unlike the simple matrix, $N$ is nonsingular: it keeps a depth value. The sides $x = \pm z$ go to $x'' = \pm1$. Choosing $\alpha$ and $\beta$ so that $z=-near \mapsto -1$ and $z=-far \mapsto +1$ gives</p>
$$\alpha = -\frac{far+near}{far-near},\qquad \beta = -\frac{2\,far\cdot near}{far-near}.$$
<p>Now the frustum has become the canonical cube, and the same clipping and the same orthographic projection finish the job. For a general frustum, first shear it to be symmetric, then scale its sides to $45^\circ$, then apply $N$; the product is the WebGL perspective matrix:</p>
$$P = \begin{bmatrix} \frac{2n}{r-l} & 0 & \frac{r+l}{r-l} & 0 \\ 0 & \frac{2n}{t-b} & \frac{t+b}{t-b} & 0 \\ 0&0& -\frac{f+n}{f-n} & -\frac{2fn}{f-n} \\ 0&0&-1&0 \end{bmatrix}$$
<p>For <code>perspective</code> ($l=-r$, $b=-t$) the third-column entries vanish and the diagonal becomes $n/right$ and $n/top$. The bottom row $(0,0,-1,0)$ is the signature of a perspective matrix: it copies $-z$ into $w$, which sets up the divide.</p>
<h4>Why depth is nonlinear</h4>
<p>Divide the third row by $w = -z_e$ (eye-space depth $z_e < 0$):</p>
$$z_{ndc} = \frac{f+n}{f-n} + \frac{2fn}{(f-n)\,z_e}.$$
<p>This is a constant plus a multiple of $1/z_e$, so it is a hyperbola, not a line. It is <b>monotonic</b> (farther points always get larger $z_{ndc}$), so depth order is preserved and hidden-surface removal still works. But the values crowd toward $+1$ very quickly. With $n=1$, $f=100$:</p>
<table><tr><th>distance $-z_e$</th><td>1</td><td>2</td><td>5</td><td>10</td><td>50</td><td>100</td></tr>
<tr><th>$z_{ndc}$</th><td>$-1$</td><td>$0.010$</td><td>$0.616$</td><td>$0.818$</td><td>$0.980$</td><td>$1$</td></tr></table>
<p>Half of the whole depth range is used up between distance 1 and 2. Everything from 10 to 100 shares less than a tenth of it. Since the depth buffer stores a fixed number of bits (for example $2^{24}$ levels), far surfaces that are close together can round to the same stored depth and flicker through each other (<b>z-fighting</b>).</p>`
      + SVG.depthCurve + String.raw`
<p>The near plane controls this. The ratio $f/n$ is what matters; with $n = 0.1$ and $f = 100$, a point only 1 unit away already has $z_{ndc} \approx 0.80$. <b>Keep near as large as the scene allows</b> (pushing far out hurts much less). Orthographic depth, by contrast, is linear.</p>
<h4>From clip coordinates to pixels</h4>
<ol><li>The vertex shader outputs $(x_c, y_c, z_c, w_c)$ in <b>clip coordinates</b>. For perspective, $w_c = -z_e$.</li>
<li>Primitives are clipped against $-w_c \le x_c, y_c, z_c \le w_c$.</li>
<li><b>Perspective division</b>: $(x_c, y_c, z_c)/w_c$ gives NDC in $[-1,1]^3$.</li>
<li><b>Viewport</b> (<code>gl.viewport(x0, y0, width, height)</code>): $x_w = x_0 + \frac{x_{ndc}+1}{2}\,width$, $y_w = y_0 + \frac{y_{ndc}+1}{2}\,height$, and the depth stored is $\frac{z_{ndc}+1}{2}$ in $[0,1]$.</li></ol>
<p>Because division happens after the shader, the perspective matrix itself is linear in homogeneous coordinates; the nonlinearity appears only in the divide.</p>` },

    { id: 'hsr', title: 'Hidden-surface removal: culling, the z-buffer and the painter\'s algorithm', topic: 'hsr',
      html: String.raw`<p>All six faces of a cube travel down the pipeline, but at most three can be seen. Deciding which surfaces are visible is <b>hidden-surface removal</b> (or visible-surface determination). Algorithms fall into two classes:</p>
<ul><li><b>Object-space</b> algorithms compare objects (polygons) with each other and find an order or a visible piece. Example: the painter's algorithm. They need all the objects at once, which fits a pipeline badly.</li>
<li><b>Image-space</b> algorithms work per pixel (per projector): for every pixel, which surface is nearest along that projector? Examples: the z-buffer and scan-line algorithms. They fit the pipeline well because each primitive can be processed independently as it arrives.</li></ul>
<h4>Back-face culling</h4>
<p>For a closed object, a face whose outward normal $n$ points away from the viewer can never be seen. With $v$ the vector from the face toward the viewer, the test is</p>
$$n\cdot v > 0 \Rightarrow \text{front face (keep)},\qquad n\cdot v < 0 \Rightarrow \text{back face (cull)},$$
<p>that is, the angle between $n$ and $v$ is less than $90^\circ$ for a visible face.</p>`
      + SVG.backface + String.raw`
<p>WebGL makes the decision after projection using the <b>winding</b> of the triangle on the screen: by default a triangle whose vertices appear counter-clockwise is a front face. The calls are</p>
<pre class="code" data-lang="javascript">gl.enable(gl.CULL_FACE);   // off by default
gl.cullFace(gl.BACK);      // gl.BACK (default), gl.FRONT or gl.FRONT_AND_BACK
gl.frontFace(gl.CCW);      // default; gl.CW reverses the meaning</pre>
<p>Culling alone is correct only for a single convex closed object. It is still worth using with the z-buffer: for a scene of $k$ cubes it removes about half of the $6k$ faces before rasterization. Culling different faces in two passes also lets you render the front and back of a surface with different colors.</p>
<h4>The z-buffer (depth buffer) algorithm</h4>
<p>Keep, for every pixel, the depth of the nearest surface drawn so far. The depth buffer has the same width and height as the color buffer and is part of the framebuffer.</p>
<ol><li>Clear every depth entry to the farthest value (1.0 in WebGL) and the color buffer to the background.</li>
<li>For each fragment of each primitive, in any order: if its depth is <b>less</b> than the stored depth, write its color and its depth; otherwise discard it.</li></ol>`
      + SVG.zbuffer + String.raw`
<p>The result is correct no matter what order the primitives arrive in, and the cost grows with the number of fragments, not with the number of pairs of polygons. The price is memory: one depth value per pixel, typically 24 or 32 bits. In WebGL you need two things, both in the JavaScript application:</p>
<pre class="code" data-lang="javascript">gl.enable(gl.DEPTH_TEST);                               // once, in init
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);    // every frame</pre>
<div class="callout warn">The z-buffer stores <b>depth</b>, not color (the color buffer stores color). And enabling DEPTH_TEST is not enough: if you clear only the color buffer, the old depths from the previous frame block the new one. Both points appeared as true/false statements on the Week 9 quiz.</div>
<h4>Painter's algorithm (depth sort)</h4>
<p>Sort the polygons by depth and draw them back to front, so nearer ones paint over farther ones, like a painter covering the background with the foreground. It needs no depth buffer, and it is how transparency is usually handled. But a single depth number per polygon is not always enough:</p>
<ul><li>polygons that <b>interpenetrate</b> (pass through each other) are partly in front and partly behind;</li>
<li>polygons can <b>overlap cyclically</b>, as below, so no back-to-front order exists. The fix is to split polygons, which is expensive. Sorting itself also costs $O(k\log k)$ for $k$ polygons and must be redone when the view changes.</li></ul>`
      + SVG.cyclic + String.raw`
<p><b>Scan-line</b> algorithms process the image one row at a time, keeping a list of the polygon edges that cross the row and resolving depth only where spans overlap. They are image-space and use little memory, but are more complicated than the z-buffer; Chapter 8 returns to them.</p>` },

    { id: 'meshes', title: 'Displaying meshes: height fields, lines over fills, and polygon offset', topic: 'hsr',
      html: String.raw`<p>A <b>mesh</b> is a set of polygons that share vertices and edges. A common special case is a <b>height field</b>: a surface $y = f(x,z)$ sampled on a regular grid, $y_{ij} = f(x_i, z_j)$, such as terrain elevations. (These surfaces are sometimes called 2.5-dimensional.) The textbook's example is the sombrero function $\sin(\pi r)/(\pi r)$.</p>
<ol><li><b>Lines only.</b> Draw a line strip for each row and each column. Cheap, but where the surface folds you see lines of the back surface through the front: there is nothing to hide them.</li>
<li><b>Filled polygons plus lines.</b> For each grid cell, draw the two triangles (as a triangle fan) in the background color with the depth test on, then draw the cell's outline (a line loop) in black. The invisible fills hide the lines behind them.</li>
<li><b>Polygon offset.</b> Step 2 draws each line exactly on top of a filled triangle at the same depth. Rounding in the rasterizer makes the line's depth sometimes slightly larger than the fill's, so parts of the lines fail the depth test and the lines look broken.</li></ol>
<p>The fix pushes the filled polygons slightly away from the viewer so the lines win:</p>
<pre class="code" data-lang="javascript">gl.enable(gl.POLYGON_OFFSET_FILL);
gl.polygonOffset(1.0, 2.0);   // factor (times the polygon's depth slope), units</pre>
<p>The offset combines a factor multiplied by how steeply the polygon's depth changes across the screen and a number of units of the smallest resolvable depth difference, so some experimentation is normal. The same tool fixes decals and outlines on coplanar surfaces.</p>
<div class="callout">Week 9 quiz: "Why are lines in the following mesh broken up?" The mesh already used hidden-surface removal; the intended answer is numerical (rounding) errors in depth, which polygon offset cures. Practice Exam 2 also stated, correctly, that polygon offset moves fragments slightly away from the viewer and can be used to draw outlines on surfaces.</div>
<p>Efficiency notes: drawing one quadrilateral per call is slow; a triangle strip per row (or one indexed draw) is much faster. Very dense meshes can show moiré patterns, so subsampling the data can look better.</p>` },

    { id: 'shadows', title: 'Projections and shadows', topic: 'projection',
      html: String.raw`<p>A shadow of a polygon on flat ground is itself a projection: the <b>light is the center of projection</b> and the ground is the projection plane. (If the light sat at the camera's COP, every shadow would hide behind its object, which is why our simple scenes so far had no visible shadows.)</p>
<p>For a point light at $(x_l, y_l, z_l)$ and the ground $y=0$: translate the light to the origin, apply a simple perspective projection onto the plane $y = -y_l$, and translate back. The middle matrix is the identity with a $-1/y_l$ placed so that $w = -y/y_l$:</p>
$$M_s = T(x_l,y_l,z_l)\begin{bmatrix}1&0&0&0\\0&1&0&0\\0&0&1&0\\0&-\frac{1}{y_l}&0&0\end{bmatrix}T(-x_l,-y_l,-z_l),$$
$$x_p = x_l - \frac{x-x_l}{(y-y_l)/y_l},\qquad y_p = 0,\qquad z_p = z_l - \frac{z-z_l}{(y-y_l)/y_l}.$$`
      + SVG.shadow + String.raw`
<p>Example: light at $(0,2,0)$, polygon edge from $(0.5,1,0)$ to $(1,1,0)$. For $(1,1,0)$: $(y-y_l)/y_l = (1-2)/2 = -0.5$, so $x_p = 0 - 1/(-0.5) = 2$: the shadow point is $(2,0,0)$. The other end gives $(1,0,0)$. The point halfway up casts a shadow twice as far out, as similar triangles predict.</p>
<p>In a program, draw the object normally, then multiply the model-view matrix by $M_s$ and draw the same vertices again in black. The shadow uses the model-view matrix even though it is a projection. Projected shadows only work for shadows on a plane; when objects shadow each other, the general method is the <b>shadow map</b>: render the depth buffer from the light, then compare each point's distance to the light with the stored depth.</p>` },
  ],

  definitions: [
    { term: 'Projector', def: 'A line that carries a point of an object to its image on the projection surface.' },
    { term: 'Center of projection (COP)', def: 'The point where all projectors meet in a perspective view; the lens center of the camera. In camera coordinates it is the origin.' },
    { term: 'Direction of projection (DOP)', def: 'The common direction of the projectors in a parallel view: what the COP becomes when it moves to infinity.' },
    { term: 'Planar geometric projection', def: 'A projection whose surface is a plane and whose projectors are straight lines. Both parallel and perspective views are of this kind.' },
    { term: 'Orthographic projection', def: 'A parallel projection whose projectors are perpendicular to the projection plane.' },
    { term: 'Axonometric view', def: 'An orthographic view with the object tilted so several principal faces show: isometric (three equal angles), dimetric (two equal), trimetric (none equal).' },
    { term: 'Oblique projection', def: 'A parallel projection whose projectors are not perpendicular to the plane; modeled as a shear followed by an orthographic projection.' },
    { term: 'Vanishing point', def: 'The image point where projections of parallel 3D lines (not parallel to the projection plane) meet in a perspective view.' },
    { term: 'Eye (camera) coordinates', def: 'Coordinates after the model-view matrix: camera at the origin looking down the negative z axis, with u, v, n as the x, y, z axes.' },
    { term: 'View-up vector', def: 'The up parameter of lookAt; its component perpendicular to the viewing direction becomes the camera v axis. It sets the twist of the camera.' },
    { term: 'View volume', def: 'The region of space the camera can see: a box for ortho, a frustum (truncated pyramid) for perspective. Everything outside is clipped.' },
    { term: 'Canonical view volume', def: 'The cube from minus one to one in x, y and z that every view volume is mapped to; in NDC it is the visible region.' },
    { term: 'Projection normalization', def: 'Transforming (distorting) the scene so that the chosen view volume becomes the canonical cube, so every projection becomes an orthographic projection of that cube.' },
    { term: 'Clip coordinates', def: 'The four-component output of the vertex shader (gl_Position), before division by w. Not yet normalized.' },
    { term: 'Perspective division', def: 'Dividing x, y and z by w after clipping, which produces normalized device coordinates.' },
    { term: 'Normalized device coordinates (NDC)', def: 'Three-dimensional coordinates in the cube from minus one to one after perspective division; the viewport maps them to pixels.' },
    { term: 'z-buffer (depth buffer)', def: 'A per-pixel buffer holding the depth of the nearest fragment drawn so far; used to keep only the nearest surface at each pixel.' },
    { term: 'Back-face culling', def: 'Discarding polygons that face away from the viewer (outward normal at more than 90 degrees from the view vector); in WebGL decided by screen winding.' },
    { term: 'Z-fighting', def: 'Flickering where two surfaces have nearly equal depth and rounding decides the winner differently from pixel to pixel.' },
    { term: 'Polygon offset', def: 'A small depth bias added to filled polygons (gl.polygonOffset) so lines or decals at the same depth are drawn reliably on top.' },
  ],

  math: [
    { title: 'lookAt camera frame (textbook / MV.js)', tex: String.raw`n=\frac{eye-at}{|eye-at|},\quad u=\frac{up\times n}{|up\times n|},\quad v=n\times u`, explain: 'n points from the at point back to the eye, so the camera looks along -n. u is the camera right axis, v the true up axis. With the other convention n\' = (at - eye)/|at - eye| the same formulas give n\' = -n, u\' = -u and v\' = v.' },
    { title: 'View matrix', tex: String.raw`V=R\,T(-eye)=\begin{bmatrix}u^T & -u\cdot eye\\ v^T & -v\cdot eye\\ n^T & -n\cdot eye\\ 0\;0\;0 & 1\end{bmatrix}`, explain: 'First translate the eye to the origin, then rotate with u, v, n as rows. V maps eye to the origin and at to (0, 0, -|eye - at|).' },
    { title: 'Orthographic projection: ortho(l, r, b, t, n, f)', tex: String.raw`N=\begin{bmatrix}\frac{2}{r-l}&0&0&-\frac{r+l}{r-l}\\0&\frac{2}{t-b}&0&-\frac{t+b}{t-b}\\0&0&-\frac{2}{f-n}&-\frac{f+n}{f-n}\\0&0&0&1\end{bmatrix}`, explain: 'Translate the box center to the origin, then scale each side to length 2. z = -n maps to -1 and z = -f to +1; w stays 1, so depth is linear.' },
    { title: 'Oblique projection', tex: String.raw`P=M_{orth}H(\theta,\phi),\quad x_p=x+z\cot\theta,\quad y_p=y+z\cot\phi`, explain: 'theta and phi are the angles the projector makes with the plane in the top and side views. The shear H makes projectors perpendicular; theta = phi = 90 degrees gives an orthographic view.' },
    { title: 'Simple perspective (projection plane z = d)', tex: String.raw`x_p=\frac{x}{z/d},\quad y_p=\frac{y}{z/d},\quad z_p=d;\qquad w=\frac{z}{d}`, explain: 'The matrix copies z/d into w; the perspective division then divides by z. d is negative because the plane is in front of a camera looking down -z.' },
    { title: 'perspective(fovy, aspect, near, far) to frustum', tex: String.raw`top=near\tan\frac{fovy}{2},\quad right=top\cdot aspect,\quad fovy=2\arctan\frac{top}{near}`, explain: 'fovy is the full vertical angle, so the half angle relates top to near. aspect is width divided by height.' },
    { title: 'Perspective (frustum) matrix', tex: String.raw`P=\begin{bmatrix}\frac{2n}{r-l}&0&\frac{r+l}{r-l}&0\\0&\frac{2n}{t-b}&\frac{t+b}{t-b}&0\\0&0&-\frac{f+n}{f-n}&-\frac{2fn}{f-n}\\0&0&-1&0\end{bmatrix}`, explain: 'The bottom row puts -z into w. For a symmetric frustum the third-column x and y entries are 0 and the diagonal is n/right and n/top.' },
    { title: 'Perspective depth in NDC', tex: String.raw`z_{ndc}=\frac{f+n}{f-n}+\frac{2fn}{(f-n)\,z_e}`, explain: 'z_e is the eye-space z (negative in front of the camera). The 1/z_e term makes depth a hyperbola: monotonic, but crowded near +1, so most precision is near the near plane.' },
    { title: 'Viewport transformation', tex: String.raw`x_w=x_0+\frac{x_{ndc}+1}{2}\,W,\quad y_w=y_0+\frac{y_{ndc}+1}{2}\,H,\quad depth=\frac{z_{ndc}+1}{2}`, explain: 'gl.viewport(x0, y0, W, H) maps NDC to pixels (origin at the lower left). The depth buffer stores values from 0 (near) to 1 (far).' },
    { title: 'Back-face test', tex: String.raw`n\cdot v>0\Rightarrow\text{front},\qquad n\cdot v<0\Rightarrow\text{back}`, explain: 'n is the outward normal, v points from the face toward the viewer. The face is visible when the angle between them is less than 90 degrees.' },
  ],

  examples: [
    { id: 'ex-lookat', title: 'Camera basis from lookAt, in both conventions', topic: 'viewing',
      problem: String.raw`eye $=(3,0,4)$, at $=(0,0,0)$, up $=(0,1,0)$. Find $u, v, n$ with the textbook convention, then with the convention $n' = (at-eye)/|at-eye|$.`,
      steps: [
        String.raw`Textbook: $eye - at = (3,0,4)$, length $\sqrt{9+16} = 5$, so $n = (0.6,\ 0,\ 0.8)$.`,
        String.raw`$u = up\times n = (0,1,0)\times(0.6,0,0.8) = (1\cdot0.8 - 0\cdot0,\ 0\cdot0.6 - 0\cdot0.8,\ 0\cdot0 - 1\cdot0.6) = (0.8,\ 0,\ -0.6)$. Its length is already 1.`,
        String.raw`$v = n\times u = (0.6,0,0.8)\times(0.8,0,-0.6) = (0\cdot(-0.6) - 0.8\cdot0,\ 0.8\cdot0.8 - 0.6\cdot(-0.6),\ 0.6\cdot0 - 0\cdot0.8) = (0,\ 1,\ 0)$.`,
        String.raw`Check: $u\cdot v = 0$, $u\cdot n = 0.48 - 0.48 = 0$, and $u\times v = (0.8,0,-0.6)\times(0,1,0) = (0.6,\ 0,\ 0.8) = n$. Right-handed.`,
        String.raw`Other convention: $n' = (at - eye)/5 = (-0.6,\ 0,\ -0.8)$. Then $u' = up\times n' = (-0.8,\ 0,\ 0.6)$ and $v' = n'\times u' = (0,\ 1,\ 0)$.`,
        String.raw`Compare: $n' = -n$ and $u' = -u$, while $v' = v$. Recognize the convention from the sign of $n$ in the answer options before choosing.`,
      ],
      answer: String.raw`Textbook: $n=(0.6,0,0.8)$, $u=(0.8,0,-0.6)$, $v=(0,1,0)$. With $n$ toward the at point: $n'=(-0.6,0,-0.8)$, $u'=(-0.8,0,0.6)$, $v'=(0,1,0)$.` },
    { id: 'ex-viewmatrix', title: 'The view matrix applied to points', topic: 'viewing',
      problem: String.raw`Using the camera of the previous example, build $V$ and transform the points at $=(0,0,0)$, $p=(3,0,0)$ and $q=(0,2,0)$ to eye coordinates.`,
      steps: [
        String.raw`Translation column: $-u\cdot eye = -(0.8\cdot3 + 0 - 0.6\cdot4) = -(2.4-2.4) = 0$; $-v\cdot eye = 0$; $-n\cdot eye = -(1.8+3.2) = -5$.`,
        String.raw`$$V = \begin{bmatrix}0.8&0&-0.6&0\\0&1&0&0\\0.6&0&0.8&-5\\0&0&0&1\end{bmatrix}$$`,
        String.raw`$V\,(0,0,0,1)^T = (0,\ 0,\ -5,\ 1)$: the at point is 5 units straight ahead, on the $-z$ axis, as it must be ($|eye-at| = 5$).`,
        String.raw`$V\,(3,0,0,1)^T = (2.4,\ 0,\ 1.8-5,\ 1) = (2.4,\ 0,\ -3.2,\ 1)$: to the right ($x>0$) and 3.2 units in front.`,
        String.raw`Sanity check with distances: $|p - eye| = |(0,0,-4)| = 4$ and $|(2.4,0,-3.2)| = \sqrt{5.76+10.24} = 4$. A rigid transformation keeps distances.`,
        String.raw`$V\,(0,2,0,1)^T = (0,\ 2,\ -5,\ 1)$: directly above the at point in the image, because $v=(0,1,0)$.`,
      ],
      answer: String.raw`at $\to(0,0,-5)$, $p\to(2.4,0,-3.2)$, $q\to(0,2,-5)$.` },
    { id: 'ex-ortho', title: 'ortho: mapping a point to NDC', topic: 'projection',
      problem: String.raw`Projection: <code>ortho(-4, 4, -2, 2, 2, 10)</code>. Find the matrix and the NDC of the eye-space point $(2,-1,-6)$. Where do the near and far planes go?`,
      steps: [
        String.raw`$\frac{2}{r-l} = \frac{2}{8} = \frac14$, $\ -\frac{r+l}{r-l} = 0$; $\ \frac{2}{t-b} = \frac24 = \frac12$, $\ -\frac{t+b}{t-b} = 0$.`,
        String.raw`$-\frac{2}{f-n} = -\frac{2}{8} = -\frac14$, $\ -\frac{f+n}{f-n} = -\frac{12}{8} = -\frac32$.`,
        String.raw`$$N = \begin{bmatrix}\frac14&0&0&0\\0&\frac12&0&0\\0&0&-\frac14&-\frac32\\0&0&0&1\end{bmatrix}$$`,
        String.raw`$x = \frac14\cdot2 = 0.5$, $\ y = \frac12\cdot(-1) = -0.5$, $\ z = -\frac14\cdot(-6) - \frac32 = 1.5 - 1.5 = 0$, $\ w = 1$.`,
        String.raw`Near plane $z=-2$: $0.5 - 1.5 = -1$. Far plane $z=-10$: $2.5 - 1.5 = 1$. Depth $-6$ is exactly halfway between, and it lands at 0: ortho depth is linear.`,
      ],
      answer: String.raw`NDC $= (0.5,\ -0.5,\ 0)$; near $\to -1$, far $\to +1$.` },
    { id: 'ex-simple-persp', title: 'Simple perspective projection of two points', topic: 'projection',
      problem: String.raw`COP at the origin, projection plane $z=d=-1$. Project $A=(3,-1.5,-6)$ and $B=(3,-1.5,-3)$ using the homogeneous matrix.`,
      steps: [
        String.raw`The matrix has bottom row $(0,0,1/d,0) = (0,0,-1,0)$, so $w = z/d = -z$.`,
        String.raw`$A$: $MA = (3,\ -1.5,\ -6,\ 6)$. Divide by $w=6$: $(0.5,\ -0.25,\ -1)$.`,
        String.raw`$B$: $MB = (3,\ -1.5,\ -3,\ 3)$. Divide by $w=3$: $(1,\ -0.5,\ -1)$.`,
        String.raw`Formula check for $A$: $x_p = x/(z/d) = 3/(-6/-1) = 3/6 = 0.5$.`,
        String.raw`$A$ and $B$ have the same $x$ and $y$, but $A$ is twice as far away, so its image is half as far from the center: diminution. Both land on the plane ($z_p = d = -1$), so their depth difference is lost in this simple version.`,
      ],
      answer: String.raw`$A\to(0.5,-0.25,-1)$, $B\to(1,-0.5,-1)$.` },
    { id: 'ex-fovy', title: 'From fovy to frustum and back', topic: 'projection',
      problem: String.raw`(a) For <code>perspective(90, 1.5, 2, 50)</code> find left, right, bottom, top. (b) Which fovy and aspect give the same volume as <code>frustum(-3, 3, -2, 2, near, 50)</code> with near $= 2\sqrt3 \approx 3.464$?`,
      steps: [
        String.raw`(a) $top = near\cdot\tan(fovy/2) = 2\tan45^\circ = 2$, so $bottom = -2$.`,
        String.raw`$right = top\cdot aspect = 2\cdot1.5 = 3$, $left = -3$. Equivalent call: <code>frustum(-3, 3, -2, 2, 2, 50)</code>.`,
        String.raw`(b) The frustum is symmetric, so perspective can describe it. $\tan(fovy/2) = top/near = 2/(2\sqrt3) = 1/\sqrt3$, so $fovy/2 = 30^\circ$ and $fovy = 60^\circ$.`,
        String.raw`$aspect = (right-left)/(top-bottom) = 6/4 = 1.5$. Same far plane: <code>perspective(60, 1.5, 2*Math.sqrt(3), 50)</code>.`,
        String.raw`Notice that (a) and (b) have the same left, right, bottom, top values but different near distances: moving the near plane closer while keeping the window size widens the field of view.`,
      ],
      answer: String.raw`(a) $l=-3, r=3, b=-2, t=2$. (b) $fovy = 60^\circ$, aspect $=1.5$.` },
    { id: 'ex-depth', title: 'A vertex from eye space to the screen, and nonlinear depth', topic: 'projection',
      problem: String.raw`With <code>perspective(90, 1.5, 2, 50)</code> and a 900 by 600 viewport, follow the eye-space point $(1,1,-4)$ to pixel coordinates and stored depth. Then compare $z_{ndc}$ at several depths for near $=1$, far $=100$.`,
      steps: [
        String.raw`Matrix entries: $n/right = 2/3$, $n/top = 1$, $-\frac{f+n}{f-n} = -\frac{52}{48} = -\frac{13}{12}$, $-\frac{2fn}{f-n} = -\frac{200}{48} = -\frac{25}{6}$, bottom row $(0,0,-1,0)$.`,
        String.raw`Clip: $x_c = \frac23$, $y_c = 1$, $z_c = -\frac{13}{12}(-4) - \frac{25}{6} = \frac{26}{6} - \frac{25}{6} = \frac16$, $w_c = 4$.`,
        String.raw`Divide by 4: NDC $= (\frac16,\ \frac14,\ \frac1{24}) \approx (0.167,\ 0.25,\ 0.042)$. Inside the cube, so not clipped.`,
        String.raw`Viewport: $x_w = \frac{1/6 + 1}{2}\cdot900 = 525$, $y_w = \frac{1/4+1}{2}\cdot600 = 375$, depth $= \frac{1/24 + 1}{2} \approx 0.521$.`,
        String.raw`The point is only 2 units past the near plane in a volume 48 units deep, yet its depth is already past the middle of the range.`,
        String.raw`Near 1, far 100: $z_{ndc} = \frac{101}{99} + \frac{200}{99\,z_e}$. At distance 2: $1.0202 - 1.0101 = 0.010$. At 10: $1.0202 - 0.2020 = 0.818$. At 50: $0.980$.`,
        String.raw`With near $0.1$ instead, distance 1 already gives $\frac{100.1}{99.9} - \frac{20}{99.9} \approx 0.802$. A tiny near distance spends almost all precision just in front of the camera.`,
      ],
      answer: String.raw`Pixel $(525, 375)$, depth $\approx 0.521$. Depth is hyperbolic in distance; keep near as large as possible.` },
    { id: 'ex-backface', title: 'Back-face test with a normal and a view vector', topic: 'hsr',
      problem: String.raw`Triangle $p_0=(1,0,0)$, $p_1=(0,1,0)$, $p_2=(0,0,1)$ is listed counter-clockwise as seen from outside. Is it a front face for an eye at $(0,0,5)$? For an eye at $(-2,-2,-2)$?`,
      steps: [
        String.raw`Normal: $n = (p_1-p_0)\times(p_2-p_0) = (-1,1,0)\times(-1,0,1) = (1\cdot1 - 0\cdot0,\ 0\cdot(-1) - (-1)\cdot1,\ (-1)\cdot0 - 1\cdot(-1)) = (1,1,1)$. It points away from the origin, outward.`,
        String.raw`Eye $(0,0,5)$: $v = eye - p_0 = (-1, 0, 5)$, $n\cdot v = -1 + 0 + 5 = 4 > 0$: front face, kept.`,
        String.raw`Eye $(-2,-2,-2)$: $v = (-3,-2,-2)$, $n\cdot v = -3-2-2 = -7 < 0$: back face, culled.`,
        String.raw`Any vertex works for $v$ because the face is planar: with $p_1$, $v=(0,-1,5)$ and $n\cdot v = 4$ again.`,
      ],
      answer: String.raw`Front face from $(0,0,5)$ ($n\cdot v = 4$); back face from $(-2,-2,-2)$ ($n\cdot v = -7$).` },
    { id: 'ex-zbuffer', title: 'z-buffer trace and memory', topic: 'hsr',
      problem: String.raw`One pixel receives three fragments in this order: green at depth 0.62, red at 0.35, blue at 0.48 (window depths, 0 = near). What is the final color? How much memory does a depth buffer need at 1920 by 1080?`,
      steps: [
        String.raw`Clear: depth 1.0, background color.`,
        String.raw`Green: $0.62 < 1.0$, pass. Store green, depth 0.62.`,
        String.raw`Red: $0.35 < 0.62$, pass. Store red, depth 0.35.`,
        String.raw`Blue: $0.48 > 0.35$, fail. Discarded; nothing changes. Any order gives the same result: red, the nearest.`,
        String.raw`Memory: $1920\times1080 = 2{,}073{,}600$ pixels. At 24 bits (3 bytes): $6{,}220{,}800$ bytes $\approx 6.2$ MB. At 32 bits (4 bytes, or 24-bit depth with an 8-bit stencil): $8{,}294{,}400$ bytes $\approx 8.3$ MB.`,
      ],
      answer: String.raw`Red (depth 0.35). About 6.2 MB at 24 bits or 8.3 MB at 32 bits per pixel.` },
  ],

  code: [
    { title: 'Camera and lens in the render loop', lang: 'javascript',
      code: `var eye = vec3(3.0, 0.0, 4.0);
var at  = vec3(0.0, 0.0, 0.0);
var up  = vec3(0.0, 1.0, 0.0);

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  var modelViewMatrix  = lookAt(eye, at, up);
  var aspect = canvas.width / canvas.height;
  var projectionMatrix = perspective(45.0, aspect, 0.5, 50.0);
  // or: ortho(-2, 2, -2 / aspect, 2 / aspect, 0.5, 50.0);
  gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix));
  gl.uniformMatrix4fv(projectionMatrixLoc, false, flatten(projectionMatrix));
  gl.drawArrays(gl.TRIANGLES, 0, numPositions);
  requestAnimationFrame(render);
}`,
      explain: 'lookAt builds the view (model-view) matrix from three points; perspective builds the projection matrix. aspect comes from the canvas so circles stay round, and near is kept well above zero for depth precision. Both matrices are sent as uniforms; flatten converts to the column-major array that uniformMatrix4fv expects. Both buffers are cleared every frame.' },
    { title: 'Vertex shader (GLSL ES 3.00)', lang: 'glsl',
      code: `#version 300 es
in vec4 aPosition;
in vec4 aColor;
out vec4 vColor;
uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;

void main() {
  vColor = aColor;
  gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition;
}`,
      explain: 'The model-view matrix is nearest the vertex, so it acts first (object to eye), and then the projection (eye to clip). The shader outputs clip coordinates; the hardware clips, divides by w and applies the viewport.' },
    { title: 'Hidden-surface removal setup', lang: 'javascript',
      code: `// in init()
gl.enable(gl.DEPTH_TEST);   // z-buffer on (default test is gl.LESS)
gl.enable(gl.CULL_FACE);    // optional speed-up for closed objects
gl.cullFace(gl.BACK);
gl.frontFace(gl.CCW);       // counter-clockwise = front (default)

// in render(), every frame
gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);`,
      explain: 'DEPTH_TEST is enabled once. The depth buffer must be cleared to the far value at the start of every frame, together with the color buffer. Culling is off by default; it removes back faces before rasterization but is not a replacement for the depth test.' },
    { title: 'Mesh drawn as outlines over hidden fills', lang: 'javascript',
      code: `gl.enable(gl.DEPTH_TEST);
gl.enable(gl.POLYGON_OFFSET_FILL);
gl.polygonOffset(1.0, 2.0);

function render() {
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform4fv(colorLoc, flatten(white));       // background color
  for (var i = 0; i < index; i += 4) gl.drawArrays(gl.TRIANGLE_FAN, i, 4);
  gl.uniform4fv(colorLoc, flatten(black));       // outline color
  for (var i = 0; i < index; i += 4) gl.drawArrays(gl.LINE_LOOP, i, 4);
  requestAnimationFrame(render);
}`,
      explain: 'Each grid cell is drawn twice: filled in the background color (hiding whatever is behind it) and outlined in black. Polygon offset pushes the filled triangles slightly farther, so the outlines are not broken by depth rounding.' },
    { title: 'Projected shadow with the model-view matrix', lang: 'javascript',
      code: `var light = vec3(0.0, 2.0, 0.0);
var m = mat4();              // identity
m[3][1] = -1.0 / light[1];   // row 3, column 1: w = -y / yl
m[3][3] = 0.0;

// draw the object
gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(modelViewMatrix));
gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);

// draw its shadow on y = 0
var shadowMV = mult(modelViewMatrix, translate(light[0], light[1], light[2]));
shadowMV = mult(shadowMV, m);
shadowMV = mult(shadowMV, translate(-light[0], -light[1], -light[2]));
gl.uniformMatrix4fv(modelViewMatrixLoc, false, flatten(shadowMV));
gl.uniform4fv(colorLoc, flatten(black));
gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);`,
      explain: 'The shadow matrix is T(light) * M * T(-light), where M is a simple perspective projection with the light at the origin. MV.js mat4 is indexed [row][column]. The same vertices are drawn a second time, in black, through the extended model-view matrix.' },
  ],

  mistakes: [
    { wrong: 'gl_Position = uModelViewMatrix * uProjectionMatrix * aPosition;', right: 'The matrix nearest the vertex acts first. Model-view must act before projection: gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition.' },
    { wrong: 'To move the camera 5 units back, translate the scene by +5 in z.', right: 'Moving the camera by M equals moving the world by the inverse of M. Backing the camera up along +z means translate(0, 0, -5) on the objects.' },
    { wrong: 'n in lookAt always points from the eye toward the at point.', right: 'In the textbook and MV.js matrix, n = normalize(eye - at) and the camera looks along -n. Some exam options use n = normalize(at - eye); then n and u flip sign but v does not. Check which one the question uses.' },
    { wrong: 'The up vector must be exactly perpendicular to the viewing direction.', right: 'Any up vector not parallel to the viewing direction works; lookAt keeps only its component in the image plane (v). An up vector parallel to the viewing direction makes up x n zero and breaks the frame.' },
    { wrong: 'In ortho and frustum, near and far are z coordinates, so they should be negative.', right: 'They are positive distances in front of the camera. The planes are z = -near and z = -far. For perspective you need far > near > 0.' },
    { wrong: 'top = near * tan(fovy).', right: 'fovy is the whole vertical angle, so top = near * tan(fovy / 2). Using the full angle gives a much wider frustum.' },
    { wrong: 'Depth in NDC is proportional to distance, so near = 0.001 costs nothing.', right: 'Perspective depth goes like a constant plus 1/z. A tiny near spends almost all depth-buffer precision right in front of the camera and causes z-fighting far away. Make near as large as possible.' },
    { wrong: 'Clip coordinates are the normalized system in the range -1 to 1.', right: 'Clip coordinates are the 4D output of the vertex shader. Only after dividing by w do you get normalized device coordinates.' },
    { wrong: 'The z-buffer stores the color of the front object, and gl.enable(gl.DEPTH_TEST) alone is enough.', right: 'The z-buffer stores depth; colors go in the color buffer. You must also clear the depth buffer every frame with gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT).' },
    { wrong: 'Back-face culling removes all hidden surfaces.', right: 'Culling only discards faces pointing away from the viewer. It is complete only for a single convex closed object; front faces hidden by other objects or by concave parts still need the z-buffer.' },
  ],

  exam: [
    { point: 'Identify views from pictures: converging parallel edges mean perspective; parallel edges staying parallel with no shrinking mean a parallel (orthographic/axonometric) view.', source: 'Week 8 Quiz Q1' },
    { point: 'The camera (viewing) transformation uses only rotations and translations, so it is a rigid-body transformation.', source: 'Week 8 Quiz Q2' },
    { point: 'Parallel lines stay parallel under orthographic projection; perspective projection is not affine, is nonlinear in z, and does not preserve parallel lines.', source: 'Week 8 Quiz Q3' },
    { point: 'The up parameter of lookAt controls the camera twist: a spinning pilot looking at a bird keeps eye and at but changes up.', source: 'Week 8 Quiz Q4 and Q9' },
    { point: 'lookAt replaces explicit rotation angles and translations; rotation and translation do not commute.', source: 'Week 8 Quiz Q5' },
    { point: 'In the vertex shader the projection matrix multiplies on the left: gl_Position = uProjectionMatrix * uModelViewMatrix * aPosition.', source: 'Week 8 Quiz Q6 and Q10' },
    { point: 'perspective(fovy, aspect, near, far) is a simplified, symmetric version of frustum(left, right, bottom, top, near, far).', source: 'Week 8 Quiz Q7 and Q10' },
    { point: 'Isometric: the projected cube edges at a corner make three equal angles (dimetric two, trimetric none).', source: 'Week 8 Quiz Q8' },
    { point: 'Normalization gives one pipeline for perspective and orthographic views by converting every projection into an orthogonal projection of the canonical view volume.', source: 'Week 8 Quiz Q11' },
    { point: 'Camera-basis questions: compute eye - at and at - eye and match the sign of n used by the options; u flips with n, v does not.', source: 'Practice Exam 2 Q6' },
    { point: 'Mapping a camera-space view volume into the default cube is projection normalization; for ortho it needs only translation and scaling.', source: 'Practice Exam 2 Q8' },
    { point: 'The perspective transformation is not affine and not reversible, but it preserves lines.', source: 'Practice Exam 2 Q10' },
    { point: 'Polygon offset moves fragments slightly away from the viewer; it fixes broken mesh lines and outlines on surfaces caused by depth rounding.', source: 'Week 9 Quiz Q1; Practice Exam 2 Q11' },
    { point: 'The z-buffer stores depth, not color; clear both buffers with gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT).', source: 'Week 9 Quiz Q2' },
    { point: 'gl.enable(gl.DEPTH_TEST) belongs in the JavaScript application, and it does not work correctly unless the depth buffer is also cleared.', source: 'Week 9 Quiz Q9' },
  ],

  practice: [
    { q: String.raw`eye $=(0,3,4)$, at $=(0,0,0)$, up $=(0,1,0)$. Using the convention $n = (at-eye)/|at-eye|$, $u = up\times n$ (normalized), $v = n\times u$, which set is correct?`,
      opts: [String.raw`$n=(0,0.6,0.8)$, $u=(1,0,0)$, $v=(0,0.8,-0.6)$`, String.raw`$n=(0,-0.6,-0.8)$, $u=(-1,0,0)$, $v=(0,0.8,-0.6)$`, String.raw`$n=(0,-0.6,-0.8)$, $u=(1,0,0)$, $v=(0,-0.8,0.6)$`, String.raw`$n=(0,-0.6,-0.8)$, $u=(0,0.8,-0.6)$, $v=(-1,0,0)$`],
      a: 1, topic: 'viewing',
      solution: String.raw`$at - eye = (0,-3,-4)$, length 5, so $n = (0,-0.6,-0.8)$. $u = (0,1,0)\times(0,-0.6,-0.8) = (1\cdot(-0.8) - 0,\ 0 - 0,\ 0 - 1\cdot0) = (-0.8,0,0)$, normalized $(-1,0,0)$. $v = n\times u = (0,-0.6,-0.8)\times(-1,0,0) = (0,\ 0.8,\ -0.6)$. The first option is the textbook convention ($n = eye - at$): its $n$ and $u$ have the opposite sign, which is exactly the trap. Option 3 flips $v$ as well, and option 4 swaps $u$ and $v$.` },
    { q: String.raw`A turntable viewer keeps the camera aimed at a statue at the origin while the camera circles it at constant height. Which lookAt parameters change from frame to frame?`,
      opts: ['at only', 'up only', 'eye only', 'eye and up'],
      a: 2, topic: 'viewing',
      solution: String.raw`The camera position moves along the circle, so eye changes. It always looks at the statue, so at is fixed. Up stays $(0,1,0)$ because the camera does not roll; lookAt recomputes $u$ and $v$ from it each frame. Up would change only if the camera twisted about its line of sight, as in the spinning-pilot quiz question.` },
    { q: String.raw`With <code>perspective(fovy, aspect, 1, 9)</code>, which eye-space depth $z_e$ is mapped to $z_{ndc} = 0$?`,
      opts: [String.raw`$z_e = -1.8$`, String.raw`$z_e = -5$ (halfway between the planes)`, String.raw`$z_e = -3$`, String.raw`$z_e = -9$`],
      a: 0, topic: 'projection',
      solution: String.raw`$z_{ndc} = \frac{f+n}{f-n} + \frac{2fn}{(f-n)z_e} = \frac{10}{8} + \frac{18}{8z_e}$. Setting this to 0 gives $z_e = -18/10 = -1.8$. Halfway in NDC is reached less than one unit past the near plane, because perspective depth is nonlinear. $-5$ would be correct for an orthographic projection with the same planes (linear depth); at $-5$ the perspective value is $1.25 - 0.45 = 0.8$.` },
    { q: String.raw`<code>ortho(0, 10, 0, 5, 1, 11)</code> is applied to the eye-space point $(5, 5, -6)$. Its NDC are:`,
      opts: [String.raw`$(0.5, 1, -0.6)$`, String.raw`$(0, 1, 0)$`, String.raw`$(0, 0, 0)$`, String.raw`$(0, 1, -1)$`],
      a: 1, topic: 'projection',
      solution: String.raw`$x$: $\frac{2}{10}\cdot5 - \frac{10}{10} = 0$ (center of the box). $y$: $\frac25\cdot5 - \frac55 = 1$ (top edge). $z$: $-\frac{2}{10}(-6) - \frac{12}{10} = 1.2 - 1.2 = 0$ (depth 6 is halfway between 1 and 11). The first option forgets the translation; the last one treats $z=-6$ as the near plane.` },
    { q: String.raw`A closed mesh has all triangles counter-clockwise as seen from outside. The program calls <code>gl.enable(gl.CULL_FACE)</code>, <code>gl.cullFace(gl.BACK)</code> and, by mistake, <code>gl.frontFace(gl.CW)</code>. What does the viewer see?`,
      opts: ['The same image as with gl.CCW', 'Nothing at all: every face is culled', 'Only the silhouette edges', 'The inner side of the far faces, so the object looks inside-out'],
      a: 3, topic: 'hsr',
      solution: String.raw`With frontFace(CW), the triangles that appear clockwise on screen count as front faces. The outward-facing triangles nearest the viewer appear counter-clockwise, so they are treated as back faces and culled. The triangles on the far side appear clockwise and are kept, so you look into the object from the inside. Not every face is culled, because winding on screen depends on which side you see.` },
    { q: String.raw`A 1280 by 720 canvas uses a 24-bit depth buffer packed with an 8-bit stencil buffer (4 bytes per pixel). How much memory does that buffer need?`,
      opts: ['About 0.9 MB', 'About 29.5 MB', 'About 3.7 MB', 'About 11 MB'],
      a: 2, topic: 'hsr',
      solution: String.raw`$1280\times720 = 921{,}600$ pixels, times 4 bytes $= 3{,}686{,}400$ bytes $\approx 3.7$ MB. 0.9 MB counts one byte per pixel; 29.5 MB confuses bits and bytes ($921{,}600\times32$ bits is 29.5 million bits, which is 3.7 MB).` },
    { q: 'Which situation defeats the painter\'s algorithm when each polygon is given a single depth value for sorting?',
      opts: ['Three polygons that overlap cyclically (A over B, B over C, C over A)', 'Two polygons far apart in depth that overlap on screen', 'A scene with more than 1000 polygons', 'Polygons drawn with back-face culling enabled'],
      a: 0, topic: 'hsr',
      solution: String.raw`With cyclic overlap (or interpenetrating polygons) no back-to-front order exists, so some polygon must be split. Polygons well separated in depth sort perfectly. Many polygons make sorting slower ($O(k\log k)$) but not wrong, and culling is independent of the painter's algorithm. The z-buffer has none of these problems because it resolves depth per pixel.` },
    { q: String.raw`An oblique projection onto $z=0$ uses $\cot\theta = \cot\phi = 0.5$. Where does the point $(2, 2, -2)$ project?`,
      opts: [String.raw`$(2, 2, 0)$`, String.raw`$(3, 3, 0)$`, String.raw`$(1, 1, 0)$`, String.raw`$(1, 2, 0)$`],
      a: 2, topic: 'projection',
      solution: String.raw`$x_p = x + z\cot\theta = 2 + (-2)(0.5) = 1$ and $y_p = y + z\cot\phi = 2 - 1 = 1$, with $z_p = 0$. $(2,2,0)$ is the orthographic result ($\theta=\phi=90^\circ$). $(3,3,0)$ comes from adding $|z|$ instead of $z$. $(1,2,0)$ shears only $x$.` },
    { q: 'A drawing of a building shows vertical edges as vertical, parallel lines, while the edges of the two walls you can see run toward two separate points on the horizon. Which view is it?',
      opts: ['One-point perspective', 'Isometric', 'Three-point perspective', 'Two-point perspective'],
      a: 3, topic: 'projection',
      solution: String.raw`Two principal directions (the two horizontal wall directions) cut the projection plane and converge; the vertical direction is parallel to the plane and stays parallel. That is two-point perspective. One-point would have only one converging family; three-point would make the verticals converge too. An isometric view has no vanishing points at all.` },
    { q: String.raw`<code>perspective(60, 2, 3, 30)</code>: what is <i>right</i>, the x value of the right edge of the near plane?`,
      opts: [String.raw`$\sqrt3 \approx 1.732$`, String.raw`$2\sqrt3 \approx 3.464$`, String.raw`$6$`, String.raw`$3\sqrt3 \approx 5.196$`],
      a: 1, topic: 'projection',
      solution: String.raw`$top = near\cdot\tan(fovy/2) = 3\tan30^\circ = 3/\sqrt3 = \sqrt3$, and $right = top\cdot aspect = 2\sqrt3 \approx 3.464$. $\sqrt3$ is top, not right. $3\sqrt3$ comes from using $\tan60^\circ$ (the full angle) without the aspect.` },
    { q: String.raw`A terrain scene uses <code>perspective(45, aspect, 0.001, 5000)</code>. Distant hills flicker where a road lies just above the ground. What is the most effective fix?`,
      opts: ['Disable the depth test for the road', 'Increase far to 50000', 'Switch to back-face culling only', 'Increase near, for example to 1.0'],
      a: 3, topic: 'projection',
      solution: String.raw`Depth precision depends mostly on near. $z_{ndc}$ behaves like a constant plus $1/z_e$, so with near $= 0.001$ almost all depth values are used up within a few centimeters of the camera, and distant surfaces round to the same depth (z-fighting). Raising near to 1 improves far precision by about a factor of 1000. Increasing far makes it slightly worse; disabling the depth test or using only culling breaks hidden-surface removal.` },
    { q: String.raw`A point light at $(0,4,0)$ casts shadows on the ground $y=0$. Where is the shadow of the point $(1, 2, 1)$?`,
      opts: [String.raw`$(2, 0, 2)$`, String.raw`$(0.5, 0, 0.5)$`, String.raw`$(1, 0, 1)$`, String.raw`$(4, 0, 4)$`],
      a: 0, topic: 'projection',
      solution: String.raw`$(y-y_l)/y_l = (2-4)/4 = -0.5$. $x_p = x_l - (x-x_l)/(-0.5) = 0 + 2 = 2$ and $z_p = 0 + 2 = 2$. Check with similar triangles: the point is halfway down from the light, so its shadow is twice as far from the light's foot. $(1,0,1)$ is the orthographic (straight-down) shadow of a distant overhead light.` },
  ],

  takeaways: [
    'Viewing has two independent parts: the model-view matrix positions the camera, the projection matrix chooses the lens. gl_Position = P * MV * vertex.',
    'Parallel views keep parallel lines parallel (orthographic, axonometric, oblique); perspective views shrink distant objects and have vanishing points (1, 2 or 3).',
    'Moving the camera is the inverse transformation applied to the world; the camera transformation is rigid (rotations and translations only).',
    'lookAt(eye, at, up): n = normalize(eye - at), u = normalize(up x n), v = n x u, V = R T(-eye). If n is defined as at - eye, n and u change sign and v does not.',
    'ortho maps a box to the canonical cube with a translation and a scale; depth stays linear. Oblique views are a shear followed by an orthographic projection.',
    'Perspective uses w: the matrix copies -z into w and the hardware divides. top = near tan(fovy/2), right = top * aspect.',
    'Perspective depth in NDC is a constant plus a multiple of 1/z: order is preserved but precision crowds near the near plane, so keep near large.',
    'Clip coordinates, then division by w gives NDC in [-1, 1], then the viewport gives pixels and a depth in [0, 1].',
    'The z-buffer keeps the nearest depth per pixel and works in any drawing order: enable DEPTH_TEST once and clear the depth buffer every frame. Culling and painter\'s sorting are partial tools.',
    'Lines drawn over filled polygons at the same depth break up because of rounding; polygon offset fixes it. Shadows on a plane are perspective projections from the light.',
  ],
  refs: [
    { label: 'Textbook §5.1, Classical and computer viewing' },
    { label: 'Textbook §5.2-5.3, Viewing with a computer; positioning of the camera; the look-at function' },
    { label: 'Textbook §5.4, Parallel projections, projection normalization, oblique projections' },
    { label: 'Textbook §5.5-5.7, Perspective projections, perspective functions, perspective normalization' },
    { label: 'Textbook §5.8, Hidden-surface removal and culling' },
    { label: 'Textbook §5.9-5.10, Displaying meshes, polygon offset, projected shadows' },
    { label: 'Week 8 quiz (viewing, camera, projections)' },
    { label: 'Week 9 quiz (hidden surfaces and meshes)' },
    { label: 'Practice Exam 2' },
  ],
});
})();
