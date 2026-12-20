import Atlas from "./atlas";
import { demo } from "./data";
export default function Page() {
  return <Atlas data={demo()} />;
}
