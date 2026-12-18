import { Language } from "@typeblind/keyboard";
import AR from "@typeblind/phonetic-model/assets/model-ar.data";
import BE from "@typeblind/phonetic-model/assets/model-be.data";
import BR from "@typeblind/phonetic-model/assets/model-br.data";
import CS from "@typeblind/phonetic-model/assets/model-cs.data";
import DA from "@typeblind/phonetic-model/assets/model-da.data";
import DE from "@typeblind/phonetic-model/assets/model-de.data";
import EL from "@typeblind/phonetic-model/assets/model-el.data";
import EN from "@typeblind/phonetic-model/assets/model-en.data";
import EN_GB from "@typeblind/phonetic-model/assets/model-en-GB.data";
import ES from "@typeblind/phonetic-model/assets/model-es.data";
import ET from "@typeblind/phonetic-model/assets/model-et.data";
import FA from "@typeblind/phonetic-model/assets/model-fa.data";
import FI from "@typeblind/phonetic-model/assets/model-fi.data";
import FR from "@typeblind/phonetic-model/assets/model-fr.data";
import HE from "@typeblind/phonetic-model/assets/model-he.data";
import HR from "@typeblind/phonetic-model/assets/model-hr.data";
import HU from "@typeblind/phonetic-model/assets/model-hu.data";
import IT from "@typeblind/phonetic-model/assets/model-it.data";
import JA from "@typeblind/phonetic-model/assets/model-ja.data";
import LT from "@typeblind/phonetic-model/assets/model-lt.data";
import LV from "@typeblind/phonetic-model/assets/model-lv.data";
import NB from "@typeblind/phonetic-model/assets/model-nb.data";
import NL from "@typeblind/phonetic-model/assets/model-nl.data";
import PL from "@typeblind/phonetic-model/assets/model-pl.data";
import PT from "@typeblind/phonetic-model/assets/model-pt.data";
import RO from "@typeblind/phonetic-model/assets/model-ro.data";
import RU from "@typeblind/phonetic-model/assets/model-ru.data";
import SL from "@typeblind/phonetic-model/assets/model-sl.data";
import SV from "@typeblind/phonetic-model/assets/model-sv.data";
import TH from "@typeblind/phonetic-model/assets/model-th.data";
import TR from "@typeblind/phonetic-model/assets/model-tr.data";
import UK from "@typeblind/phonetic-model/assets/model-uk.data";
import VI from "@typeblind/phonetic-model/assets/model-vi.data";

export function modelAssetPath(language: Language): string {
  switch (language) {
    case Language.AR:
      return AR;
    case Language.BE:
      return BE;
    case Language.BR:
      return BR;
    case Language.CS:
      return CS;
    case Language.DA:
      return DA;
    case Language.DE:
      return DE;
    case Language.EL:
      return EL;
    case Language.EN:
      return EN;
    case Language.EN_GB:
      return EN_GB;
    case Language.ES:
      return ES;
    case Language.ET:
      return ET;
    case Language.FA:
      return FA;
    case Language.FI:
      return FI;
    case Language.FR:
      return FR;
    case Language.HE:
      return HE;
    case Language.HR:
      return HR;
    case Language.HU:
      return HU;
    case Language.IT:
      return IT;
    case Language.JA:
      return JA;
    case Language.LT:
      return LT;
    case Language.LV:
      return LV;
    case Language.NB:
      return NB;
    case Language.NL:
      return NL;
    case Language.PL:
      return PL;
    case Language.PT:
      return PT;
    case Language.RO:
      return RO;
    case Language.RU:
      return RU;
    case Language.SL:
      return SL;
    case Language.SV:
      return SV;
    case Language.TH:
      return TH;
    case Language.TR:
      return TR;
    case Language.UK:
      return UK;
    case Language.VI:
      return VI;
    default:
      throw new Error();
  }
}
