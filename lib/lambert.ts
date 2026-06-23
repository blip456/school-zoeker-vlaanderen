// Convert Lambert72 (EPSG:31370) to WGS84 (lat/lng)
// Using proj4 projection formulas
import proj4 from 'proj4'

const LAMBERT72 =
  '+proj=lcc +lat_1=51.16666723333333 +lat_2=49.8333339 +lat_0=90 +lon_0=4.367486666666666 +x_0=150000.013 +y_0=5400088.438 +ellps=intl +towgs84=-106.869,52.2978,-103.724,0.3366,-0.457,1.8422,-1.2747 +units=m +no_defs'

const WGS84 = '+proj=longlat +datum=WGS84 +no_defs'

export function lambert72ToLatLng(lx: number, ly: number): { lat: number; lng: number } {
  const [lng, lat] = proj4(LAMBERT72, WGS84, [lx, ly])
  return { lat, lng }
}
